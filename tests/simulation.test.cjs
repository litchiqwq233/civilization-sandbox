const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");

function sandbox() {
  const elements = new Map();
  const timers = new Map();
  const storage = new Map();
  let timerId = 0;
  const context = vm.createContext({
    console,
    document: {
      querySelector(selector) {
        if (!elements.has(selector)) elements.set(selector, {
          textContent: "", disabled: false, style: {},
          classList: { toggle() {} },
        });
        return elements.get(selector);
      },
    },
    setTimeout(callback, delay) {
      const id = ++timerId;
      timers.set(id, { callback, delay });
      return id;
    },
    clearTimeout(id) { timers.delete(id); },
    localStorage: {
      getItem(key) { return storage.get(key) ?? null; },
      setItem(key, value) { storage.set(key, String(value)); },
      removeItem(key) { storage.delete(key); },
    },
  });
  const source = fs.readFileSync(path.join(__dirname, "../app.js"), "utf8");
  vm.runInContext(source.slice(0, source.lastIndexOf("\nloadLocal();")), context);
  vm.runInContext(`
    renderAgents = () => {};
    renderMap = () => {};
    saveLocal = () => {};
    addEvent = (title, description, time) => state.eventHistory.push({ title, description, time });
    state.map = Array.from({ length: MAP_ROWS }, () => Array(MAP_COLS).fill("plains"));
  `, context);
  return { context, timers, storage, run: (code) => vm.runInContext(code, context) };
}

test("agent goals are validated, deduplicated, limited, and exposed to decisions", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0];
    const firstGoal = addAgentGoal(lin, { title: "寻找未知地形", objective: { type: "explore_unknown", count: 2 } }, ["memory-1"]);
    const duplicateGoal = addAgentGoal(lin, { title: "继续探索", objective: { type: "explore_unknown", count: 4 } });
    const invalidGoal = addAgentGoal(lin, { title: "收集稀有矿物", objective: { type: "collect_item", item: "gold", amount: 2 } });
    addAgentGoal(lin, { title: "采集木材", objective: { type: "collect_item", item: "wood", amount: 2 } });
    addAgentGoal(lin, { title: "制作火种", objective: { type: "craft_fire" } });
    const overLimitGoal = addAgentGoal(lin, { title: "制造工具", objective: { type: "craft_stone_tool" } });
    const modelInput = JSON.parse(buildAgentMessages(lin)[1].content);
  `);
  assert.ok(run("firstGoal"));
  assert.equal(run("duplicateGoal"), null);
  assert.equal(run("invalidGoal"), null);
  assert.equal(run("overLimitGoal"), null);
  assert.equal(run("lin.goals.filter((goal) => goal.status === 'active').length"), 3);
  assert.deepEqual(JSON.parse(run("JSON.stringify(firstGoal.sourceMemoryIds)")), ["memory-1"]);
  assert.equal(run("modelInput.当前目标[0].目标"), "寻找未知地形");
});

test("goal progress advances only when exploration, collection, or crafting succeeds", () => {
  const { run } = sandbox();
  run(`
    state.day = 2;
    const lin = state.agents[0];
    addAgentGoal(lin, { title: "采集两份木材", objective: { type: "collect_item", item: "wood", amount: 2 } });
    state.map[lin.y][lin.x] = "forest";
    lin.inventory.food = 10;
    resolveTile(lin, "chop");
    const failedProgress = lin.goals[0].progress;
    lin.inventory.food = 0;
    resolveTile(lin, "chop");
    resolveTile(lin, "chop");
    const completedStatus = lin.goals[0].status;
  `);
  assert.equal(run("failedProgress"), 0);
  assert.equal(run("completedStatus"), "completed");
  assert.equal(run("state.eventHistory.some((event) => event.title.includes('完成目标'))"), true);
});

test("decision and reflection parsers retain goal proposals", () => {
  const { run } = sandbox();
  assert.equal(run(`parseDecision(JSON.stringify({ goalIntent: { title: "制作工具", objective: { type: "craft_stone_tool" } } })).goalIntent.title`), "制作工具");
  assert.equal(run(`parseReflectionResponse(JSON.stringify([{ insight: "我想掌握工具制作。", goalProposal: { title: "制作工具", objective: { type: "craft_stone_tool" } } }]))[0].goalProposal.title`), "制作工具");
});

test("dehydration is not replaced by eating when no water is known", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0];
    lin.hunger = 84;
    lin.hydration = 0;
    lin.inventory.food = 1;
    const decision = survivalOverride(lin, { action: "eat", moves: [] });
  `);
  assert.equal(run("decision.action"), "explore");
  assert.match(run("decision.thought"), /脱水/);
  assert.equal(run("decision.moves.length"), 1);
  run("executeDecision(lin, { action: 'eat', moves: [] })");
  assert.equal(run("lin.inventory.food"), 1);
  assert.equal(run("lin.hunger"), 76);
});

test("low projected stamina does not force feeding and the threshold is explicit knowledge", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0];
    lin.hunger = 44;
    lin.inventory.food = 1;
    const withFood = survivalOverride(lin, { action: "rest", moves: [] });
    lin.hunger = 52;
    lin.inventory.food = 0;
    const withoutFood = survivalOverride(lin, { action: "rest", moves: [] });
    const modelInput = JSON.parse(buildAgentMessages(lin)[1].content);
  `);
  assert.equal(run("withFood.action"), "rest");
  assert.equal(run("withoutFood.action"), "rest");
  assert.equal(run("modelInput.出生时已知.includes(STAMINA_RULES_FACT)"), true);
  assert.match(run("buildAgentMessages(lin)[0].content"), /不要求提前进食，是否进食由你决定/);
});

test("imminent starvation death overrides drinking or resting", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0];
    lin.health = 8;
    lin.hunger = 28;
    lin.hydration = 100;
    lin.inventory.food = 1;
    const withFood = survivalOverride(lin, { action: "drink", moves: [] });
    lin.inventory.food = 0;
    const withoutFood = survivalOverride(lin, { action: "drink", moves: [] });
  `);
  assert.equal(run("withFood.action"), "eat");
  assert.equal(run("withoutFood.action"), "explore");
  assert.match(run("withoutFood.thought"), /死亡/);
});

test("death keeps its concrete cause even when hunger and hydration are still high", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0];
    lin.hunger = 84;
    lin.hydration = 78;
    lin.health = 20;
    killAgent(lin, "被野兽杀死");
  `);
  assert.equal(run("lin.alive"), false);
  assert.equal(run("lin.deathReason"), "被野兽杀死");
  assert.equal(run("lin.status"), "被野兽杀死");
  assert.match(run("state.eventHistory.at(-1).description"), /死亡原因：被野兽杀死/);
});

test("new worlds start with ten distinct preset agents", () => {
  const { run } = sandbox();
  assert.equal(run("state.agents.length"), 10);
  assert.equal(run("new Set(state.agents.map((agent) => agent.id)).size"), 10);
  assert.equal(run("new Set(state.agents.map((agent) => `${agent.x},${agent.y}`)).size"), 10);
});

test("world archive contains complete resume state and round records but never credentials", () => {
  const { run } = sandbox();
  run(`
    state.day = 3;
    state.worldName = "存档测试";
    state.model.apiKey = "must-not-be-saved";
    state.agents[0].memory.push("第3日找到水源");
    state.archiveTurns.push({ day: 3, agents: [{ name: state.agents[0].name, actionDetails: ["找到水源"] }] });
    const savedArchive = JSON.parse(JSON.stringify(buildArchive()));
  `);
  assert.equal(run("savedArchive.snapshot.day"), 3);
  assert.equal(run("savedArchive.snapshot.worldName"), "存档测试");
  assert.equal(run("savedArchive.snapshot.agents[0].memory.at(-1)"), "第3日找到水源");
  assert.equal(run("savedArchive.turns[0].agents[0].actionDetails[0]"), "找到水源");
  assert.equal(run("JSON.stringify(savedArchive).includes('must-not-be-saved')"), false);
});

test("importing a world archive restores its map, memories, and event history", () => {
  const { run } = sandbox();
  run(`
    state.map = Array.from({ length: MAP_ROWS }, () => Array(MAP_COLS).fill("water"));
    state.day = 5;
    state.worldName = "可恢复世界";
    state.agents[0].memory = ["曾找到水源"];
    state.eventHistory = [{ title: "找到水源", description: "林发现一处水域", time: "第5日" }];
    const savedArchive = JSON.parse(JSON.stringify(buildArchive()));
    renderEventTimeline = () => {};
    updateWorldIdentity = () => {};
    updateSimulationModeUi = () => {};
    discoverLocal = () => {};
    observeEncounters = () => {};
    ensureBeastsForMap = () => {};
    applyArchive(savedArchive);
  `);
  assert.equal(run("state.day"), 5);
  assert.equal(run("state.worldName"), "可恢复世界");
  assert.equal(run("state.map[0][0]"), "water");
  assert.equal(run("state.agents[0].memory[0]"), "曾找到水源");
  assert.equal(run("state.eventHistory[0].title"), "找到水源");
  assert.equal(run("state.isRunning"), false);
});

test("adjacent agents receive an explicit zero-cost dialogue opportunity", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0]; const yao = state.agents[1];
    state.beasts = [];
    yao.x = lin.x + 1; yao.y = lin.y;
    modelMessages = buildAgentMessages(lin);
    modelInput = JSON.parse(modelMessages[1].content);
  `);
  assert.match(run("modelInput.对话机会"), /零成本/);
  assert.match(run("modelInput.对话机会"), /不占每日行动次数/);
  assert.match(run("modelInput.对话机会"), /同一天.*3次普通行动额度/);
  assert.equal((run("modelMessages[0].content").match(/零成本/g) || []).length <= 2, true);
  assert.match(run("modelMessages[0].content"), /可以先对话，再在同一天继续/);
  assert.match(run("demoThought(lin)"), /不占行动点、体力、饱食度或水分/);
});

test("agent avatar colors stay with the agent when roster order changes", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents.find((agent) => agent.id === "lin");
    const yao = state.agents.find((agent) => agent.id === "yao");
    const linColor = lin.avatarColor;
    const yaoColor = yao.avatarColor;
    state.agents = [yao, lin, ...state.agents.filter((agent) => !["lin", "yao"].includes(agent.id))];
  `);
  assert.equal(run("state.agents[0].id"), "yao");
  assert.equal(run("state.agents[0].avatarColor"), "coral");
  assert.equal(run("state.agents[1].id"), "lin");
  assert.equal(run("state.agents[1].avatarColor"), "");
  assert.equal(run("linColor"), "");
  assert.equal(run("yaoColor"), "coral");
});

test("public model thought preserves valid Chinese and rejects prompt/meta output", () => {
  const { run } = sandbox();
  for (const [thought, action] of [["我看到西侧水源，准备饮水。", "drink"], ["我准备观察附近地形。", "observe"]]) {
    const publicThought = run(`sanitizePublicThought(${JSON.stringify(thought)})`);
    assert.ok(publicThought.length > 0);
  }
  assert.equal(run('sanitizePublicThought("我看到西侧水源，准备饮水。")'), "我看到西侧水源，准备饮水。");
  assert.equal(run('sanitizePublicThought("I will drink water.")'), "");
  assert.equal(run('sanitizePublicThought("We need answer JSON only.")'), "");
});

test("generic observation slogans are not passed off as model summaries", () => {
  const { run } = sandbox();
  assert.equal(run('sanitizePublicThought("我先观察周围，再决定下一步行动。")'), "");
  assert.equal(run('sanitizePublicThought("我会留意眼前环境的变化，再决定下一步怎么走。")'), "");
});

test("empty and one-character summaries are not expanded into fabricated narration", () => {
  const { run } = sandbox();
  assert.equal(run('sanitizePublicThought("模型无法解析，请返回JSON。")'), "");
  assert.equal(run('sanitizePublicThought("水")'), "");
});

test("long model summaries are preserved without character truncation", () => {
  const { run } = sandbox();
  const thought = `我发现北边是一片林地，那里可能有木材，也要留意野兽。我准备先沿东侧平原移动，确认水源和灌木的位置，再决定是否进入森林。这次先保存体力，等看清周围以后再选择更稳妥的路线。${"继续观察地形并记住资源分布。".repeat(12)}`;
  const publicThought = run(`sanitizePublicThought(${JSON.stringify(thought)})`);
  assert.match(publicThought, /北边是一片林地/);
  assert.equal(publicThought, thought);
});

test("known water and current water take priority over a safe food reserve", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0];
    lin.hunger = 84;
    lin.hydration = 0;
    lin.inventory.food = 1;
    rememberTerrain(lin, lin.x + 1, lin.y, "water");
    const decision = survivalOverride(lin, { action: "eat", moves: [] });
  `);
  assert.equal(run("decision.action"), "drink");
  assert.equal(run("decision.moves.join(',')"), "E");
  run('state.map[lin.y][lin.x] = "water"');
  assert.equal(run('survivalOverride(lin, { action: "eat", moves: [] }).action'), "drink");
});

test("urgent hydration does not attempt to drink before reaching a distant water tile", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0];
    lin.x = 3; lin.y = 5; lin.hydration = 0;
    state.map[5][6] = "plains"; state.map[5][7] = "plains"; state.map[5][8] = "water";
    rememberTerrain(lin, 8, 5, "water");
    decision = survivalOverride(lin, { thought: "找水", moves: [], action: "explore" });
    executeDecision(lin, decision);
  `);
  assert.equal(run("lin.x"), 5);
  assert.equal(run("lin.hydration"), 0);
  assert.equal(run("lin.actionsUsed"), 2);
  assert.deepEqual(JSON.parse(run("JSON.stringify(lin.dayActions)")), ["move", "move"]);
  assert.equal(run('state.eventHistory.some((event) => event.title === "林 未能饮水")'), true);
});

test("urgent hunger does not attempt to forage before reaching a distant shrub", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0];
    lin.x = 3; lin.y = 5; lin.hunger = 0;
    state.map[5][6] = "plains"; state.map[5][7] = "plains"; state.map[5][8] = "shrub";
    rememberTerrain(lin, 8, 5, "shrub");
    decision = survivalOverride(lin, { thought: "找食物", moves: [], action: "explore" });
    executeDecision(lin, decision);
  `);
  assert.equal(run("lin.x"), 5);
  assert.equal(run("lin.inventory.food"), 0);
  assert.equal(run("lin.actionsUsed"), 2);
  assert.deepEqual(JSON.parse(run("JSON.stringify(lin.dayActions)")), ["move", "move"]);
  assert.equal(run('state.eventHistory.some((event) => event.title === "林 未能采集野果")'), true);
});

test("hunger, dehydration, and low health are evaluated separately", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0];
    lin.hunger = 10;
    lin.hydration = 100;
    lin.inventory.food = 1;
  `);
  assert.equal(run('survivalOverride(lin, { action: "drink", moves: [] }).action'), "eat");
  run('lin.hunger = 84; lin.hydration = 0; lin.health = 20; state.map[lin.y][lin.x] = "water"');
  assert.equal(run('survivalOverride(lin, { action: "attack", moves: [] }).action'), "drink");
});

test("old water reserves migrate without inversion", () => {
  const { run } = sandbox();
  assert.equal(run('ensureAgentData({ thirst: 12 }).hydration'), 12);
  assert.equal(run('ensureAgentData({ hydration: 80, thirst: 12 }).hydration'), 80);
  assert.equal(run('"thirst" in ensureAgentData({ thirst: 12 })'), false);
  assert.equal(run("makeAgent({}).hydration"), 100);
});

test("saved agents replace outdated stamina facts with the nourishment-based recovery rule", () => {
  const { run } = sandbox();
  const oldFacts = [
    "每天饱食度先减少8点，再检查体力恢复；当天消耗后饱食度低于45%时不能恢复体力。若准备休息且预计会低于45%，背包有食物时可先吃东西",
    "每天行动结算时先消耗8点饱食度，再检查体力恢复；结算后饱食度达到45%会恢复10点体力，低于45%则不恢复。因此行动开始时饱食度不高于52%时，当天体力不会恢复；这只是状态规则，不要求提前进食，是否吃东西由自己决定",
  ];
  oldFacts.forEach((oldFact) => {
    assert.equal(run(`ensureAgentData({ knownFacts: [${JSON.stringify(oldFact)}] }).knownFacts.includes(${JSON.stringify(oldFact)})`), false);
  });
  assert.equal(run("ensureAgentData({ knownFacts: [] }).knownFacts.includes(STAMINA_RULES_FACT)"), true);
});

test("curiosity grows from observation without rewriting the agent action", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0];
    lin.observeStreak = 1;
    lin.curiosity = 80;
    const decision = enforceDecision(lin, { thought: "北边有一片陌生林地，我想靠近看看。", action: "observe", moves: [] });
  `);
  assert.equal(run("decision.action"), "observe");
  assert.equal(run("decision.moves.length"), 0);
  assert.equal(run("decision.thought"), "北边有一片陌生林地，我想靠近看看。");
});

test("well-supplied agents gain curiosity from ordinary actions", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0];
    lin.hunger = 100; lin.hydration = 100; lin.stamina = 100; lin.health = 100;
    lin.curiosity = 50;
    executeDecision(lin, { thought: "我先休息。", action: "rest", moves: [] });
  `);
  assert.equal(run("lin.curiosity"), 54);
});

test("daily action plans count each move and action while observation is free", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0];
    lin.x = 5; lin.y = 5; lin.hunger = 50; lin.stamina = 50; lin.inventory.food = 1;
    executeDecision(lin, {
      thought: "我先观察，再吃东西并向东移动。",
      actions: [{ action: "observe" }, { action: "eat" }, "E", "S", { action: "drink" }],
      moves: [], action: "observe",
    });
  `);
  assert.equal(run("lin.actionsUsed"), 3);
  assert.deepEqual(JSON.parse(run("JSON.stringify(lin.dayActions)")), ["eat", "move", "move"]);
  assert.equal(run("lin.x"), 6);
  assert.equal(run("lin.y"), 6);
  assert.equal(run("lin.inventory.food"), 0);
  assert.equal(run("lin.hunger"), 78);
  // 50 - observe 2 - eat 4 + eat 5 - two moves 16 = 33; well fed at settlement: +20.
  assert.equal(run("lin.stamina"), 53);
  assert.equal(run("lin.hydration"), 89);
});

test("decision parsing accepts ordered action plans and context advertises the daily budget", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0];
    const parsed = parseDecision(JSON.stringify({ actions: ["n", { action: "eat" }, "e", { action: "invalid" }] }));
    const context = JSON.parse(buildAgentMessages(lin)[1].content);
  `);
  assert.deepEqual(JSON.parse(run("JSON.stringify(parsed.actions)")), [{ action: "N" }, { action: "eat" }, { action: "E" }]);
  assert.equal(run("context.生存状态.今日行动额度"), 3);
  assert.match(run("buildAgentMessages(lin)[0].content"), /每天最多进行3次行动/);
});

test("legacy move and action decisions consume the same daily action budget", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0];
    lin.x = 5; lin.y = 5; state.map[5][6] = "shrub"; lin.inventory.food = 0; lin.stamina = 50;
    executeDecision(lin, { thought: "采下眼前果实。", moves: ["E"], action: "forage" });
  `);
  assert.equal(run("lin.actionsUsed"), 2);
  assert.deepEqual(JSON.parse(run("JSON.stringify(lin.dayActions)")), ["move", "forage"]);
  assert.equal(run("lin.inventory.food"), 1);
  assert.equal(run("lin.stamina"), 56);
});

test("an explicit actions array preserves the model's chosen order without prioritizing movement", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0];
    lin.x = 5; lin.y = 5; state.map[5][5] = "shrub"; lin.inventory.food = 0;
    executeDecision(lin, { thought: "先采摘再向东移动。", moves: ["E"], actions: [{ action: "forage" }, "E"], action: "forage" });
  `);
  assert.equal(run("lin.x"), 6);
  assert.equal(run("lin.inventory.food"), 1);
  assert.deepEqual(JSON.parse(run("JSON.stringify(lin.dayActions)")), ["forage", "move"]);
  assert.deepEqual(JSON.parse(run("JSON.stringify(lin.plannedActions)")), ["forage", "E"]);
});

test("curiosity never overrides nearby social choices or survival urgency", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0]; const yao = state.agents[1];
    lin.observeStreak = 4; lin.curiosity = 100;
    yao.x = lin.x + 1; yao.y = lin.y;
    const social = enforceDecision(lin, { action: "observe", target: "yao", moves: [] });
    yao.x += 4;
    lin.hydration = 10;
    const survival = enforceDecision(lin, { action: "observe", moves: [] });
  `);
  assert.equal(run("social.action"), "observe");
  assert.equal(run("survival.action"), "explore");
});

test("memory, inventory, needs, and model context are isolated per agent", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0];
    const yao = state.agents[1];
    lin.hunger = 56;
    lin.hydration = 0;
    lin.inventory.food = 1;
    lin.memory.push("lin-only-memory");
    rememberTerrain(lin, 0, 0, "water");
    consumeFood(lin);
    state.map[lin.y][lin.x] = "water";
    resolveTile(lin, "drink");
  `);
  assert.equal(run("yao.hunger"), 100);
  assert.equal(run("yao.hydration"), 100);
  assert.equal(run("yao.inventory.food"), 0);
  assert.equal(run("yao.memory.length"), 0);
  assert.equal(run('Boolean(yao.knownTerrain["0,0"])'), false);
  assert.equal(run('JSON.stringify(buildAgentMessages(yao)).includes("lin-only-memory")'), false);
  assert.equal(run('JSON.parse(buildAgentMessages(lin)[1].content).生存状态.水分'), 62);
  assert.equal(run('"口渴度" in JSON.parse(buildAgentMessages(lin)[1].content).生存状态'), false);
});

test("legacy memory migrates to dated importance metadata without dropping records", () => {
  const { run } = sandbox();
  run(`
    state.day = 12;
    const legacy = ensureAgentData({ id: "legacy", name: "旧原灵", memory: ["第2日确认水源坐标", "第9日我目睹原灵死亡"] });
    appendMemory(legacy, "第12日我发现新的水源");
  `);
  assert.equal(run("legacy.memory.length"), 3);
  assert.equal(run("legacy.memoryMeta[0].createdDay"), 2);
  assert.equal(run("legacy.memoryMeta[1].importance"), 9);
  assert.equal(run("legacy.memoryMeta[2].createdDay"), 12);
});

test("known memory events use explicit rules while unfamiliar experiences await model review", () => {
  const { run } = sandbox();
  assert.equal(run('memoryImportanceAssessment("第4日我受到8点伤害").score'), 3);
  assert.equal(run('memoryImportanceAssessment("第4日我受到25点伤害").score'), 7);
  assert.equal(run('memoryImportanceAssessment("第4日我目睹原灵死亡").score'), 9);
  assert.equal(run('memoryImportanceAssessment("第4日我第一次在风暴里救下陌生旅人").source'), "pending");
  run('appendMemory(state.agents[0], "第4日我第一次在风暴里救下陌生旅人")');
  assert.equal(run('state.agents[0].memoryMeta.at(-1).importance'), 4);
  assert.equal(run('state.agents[0].memoryMeta.at(-1).importanceSource'), "pending");
});

test("importance model review batches at most ten uncertain memories and validates returned scores", async () => {
  const { context, run } = sandbox();
  run(`
    const lin = state.agents[0];
    lin.memory = Array.from({ length: 12 }, (_, index) => "经历" + index);
    lin.memoryMeta = lin.memory.map((_, index) => ({ id: "memory-" + index, importance: 4, importanceSource: "pending" }));
    callModelWithFailover = async (messages) => {
      reviewPayload = JSON.parse(messages[1].content);
      return { content: JSON.stringify({ ratings: [
        { index: 0, score: 9, reason: "关键转折" },
        { index: 999, score: 10, reason: "越界项" },
        { index: 1, score: 20, reason: "非法分数" },
      ] }) };
    };
  `);
  const reviewed = await vm.runInContext("reviewAgentMemoryImportance(lin)", context);
  assert.equal(reviewed, true);
  assert.equal(run("reviewPayload.待评经历.length"), 10);
  assert.equal(run("lin.memoryMeta[0].importance"), 9);
  assert.equal(run('lin.memoryMeta[0].importanceSource'), "model");
  assert.equal(run("lin.memoryMeta[1].importance"), 4);
  assert.equal(run('lin.memoryMeta[11].importanceSource'), "pending");
});

test("semantic retrieval admits older relevant and important memories without blind rotation", () => {
  const { run } = sandbox();
  run(`
    state.day = 5;
    const lin = state.agents[0];
    lin.memory = Array.from({ length: 30 }, (_, index) => "经历" + index);
    lin.memoryMeta = lin.memory.map((_, index) => ({ id: "memory-" + index, createdDay: 1, lastAccessDay: index === 3 ? 1 : 5, importance: index === 3 ? 10 : 2 }));
    const vectors = lin.memory.map((_, index) => index === 3 ? [1, 0] : [0, 1]);
    const retrieved = retrieveAgentMemories(lin, 3, { mode: "语义向量", queryVector: [1, 0], vectors });
    const visibleRanking = rankAgentMemories(lin, { mode: "语义向量", queryVector: [1, 0], vectors });
  `);
  assert.equal(run("retrieved.length"), 3);
  assert.equal(run("visibleRanking.length"), 30);
  assert.equal(run("retrieved.some((item) => item.index === 3)"), true);
  assert.match(run('lin.memoryMeta[3].lastRetrievalReason'), /语义相关/);
  assert.doesNotMatch(run('JSON.stringify(retrieved)'), /久未取用轮换/);
  assert.match(run('JSON.stringify(buildAgentMessages(state.agents[0])[1].content)'), /纳入依据/);
  run("const messages = buildAgentMessages(state.agents[0])");
  assert.equal(run("messages.retrievedMemoryIds.length"), 12);
  assert.equal(run("messages.retrievedMemoryIds.every((id) => lin.memoryMeta.some((meta) => meta.id === id))"), true);
});

test("embedding requests use the shared provider config and validate dimensions", async () => {
  const { context, run } = sandbox();
  run(`state.model = { provider: "OpenAI 兼容接口", model: "chat-model", endpoint: "https://example.test/v1", apiKey: "session-key" }`);
  context.fetch = async (url, options) => {
    context.embeddingRequest = { url, options: JSON.parse(options.body) };
    return { ok: true, json: async () => ({ vectors: [[1, 0], [0, 1]] }) };
  };
  const vectors = await vm.runInContext('requestEmbeddingVectors(state.model, "embed-model", ["first", "second"])', context);
  assert.equal(run("embeddingRequest.url"), "/api/embeddings");
  assert.equal(run("embeddingRequest.options.api_key"), "session-key");
  assert.equal(run("embeddingRequest.options.embedding_model"), "embed-model");
  assert.equal(vectors.length, 2);
  assert.equal(vectors[0][0], 1);
});

test("retrieval refreshes recency no more than once per world day", () => {
  const { run } = sandbox();
  run(`
    state.day = 5;
    const lin = state.agents[0];
    lin.memory = ["关键经历"];
    lin.memoryMeta = [{ id: "old", createdDay: 1, lastAccessDay: 1, importance: 8 }];
    retrieveAgentMemories(lin, 1);
    const firstAccessDay = lin.memoryMeta[0].lastAccessDay;
    state.day = 6;
    retrieveAgentMemories(lin, 1);
  `);
  assert.equal(run("firstAccessDay"), 5);
  assert.equal(run("lin.memoryMeta[0].lastAccessDay"), 6);
});

test("importance review rotates over the full living-agent list as pending agents are cleared", async () => {
  const { context, run } = sandbox();
  run(`
    const agents = state.agents;
    agents.forEach((agent) => {
      agent.memory = [agent.name + "经历"];
      agent.memoryMeta = [{ id: agent.id + "-memory", importance: 4, importanceSource: "pending" }];
    });
    reviewedAgents = [];
    reviewAgentMemoryImportance = async (agent) => {
      reviewedAgents.push(agent.id);
      agent.memoryMeta[0].importanceSource = "model";
      return true;
    };
  `);
  for (let day = 0; day < 2; day += 1) {
    await vm.runInContext("reviewPendingMemoryImportance(state.agents, state.worldRevision)", context);
  }
  assert.equal(run("new Set(reviewedAgents).size"), 6);
  assert.equal(run("reviewedAgents.length"), 6);
});

test("memory recency decays by the Stanford game-hour exponential and retrieval stays bounded", () => {
  const { run } = sandbox();
  run(`
    state.day = 10;
    const lin = state.agents[0];
    lin.memory = ["第1日旧经历", "第10日近期经历"];
    lin.memoryMeta = [
      { id: "old", type: "observation", createdDay: 1, lastAccessDay: 1, importance: 2 },
      { id: "new", type: "observation", createdDay: 10, lastAccessDay: 10, importance: 2 },
    ];
    const oldScore = memoryRecencyScore(lin.memoryMeta[0]);
    const expectedOldScore = 0.995 ** (9 * 24);
    const ranked = retrieveAgentMemories(lin, 1);
    for (let index = 0; index < 20; index += 1) appendMemory(lin, "第10日记忆" + index);
    const bounded = retrieveAgentMemories(lin, 12);
  `);
  assert.equal(run("oldScore"), run("expectedOldScore"));
  assert.equal(run("ranked[0].entry"), "第10日近期经历");
  assert.equal(run("bounded.length"), 12);
  assert.equal(run("lin.memory.length"), 22);
});

test("reflection triggers at 40 accumulated importance points", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0];
    lin.memoryMeta = Array.from({ length: 8 }, (_, index) => ({ id: "lin-memory-" + index, importance: 5 }));
  `);
  assert.equal(run("MEMORY_REFLECTION_IMPORTANCE_THRESHOLD"), 40);
  assert.equal(run("reflectionImportanceSinceLast(lin)"), 40);
  run("lin.memoryMeta.pop()");
  assert.equal(run("reflectionImportanceSinceLast(lin)"), 35);
});

test("reflection is checked against accumulated importance and stores verifiable source links", async () => {
  const { context, run } = sandbox();
  run(`
    const lin = state.agents[0];
    lin.memory = Array.from({ length: 15 }, (_, index) => "第1日重要经历" + index);
    lin.memoryMeta = lin.memory.map((_, index) => ({ id: "lin-memory-" + index, type: "observation", createdDay: 1, lastAccessDay: 1, importance: 10, sourceMemoryIds: [] }));
    callModelWithFailover = async () => ({ content: JSON.stringify([{ insight: "这些经历反复显示我会记住重要发现。", sourceIndices: [0, 2] }]) });
  `);
  assert.equal(run("reflectionImportanceSinceLast(lin)"), 150);
  const reflected = await vm.runInContext("reflectOnAgentMemories(lin)", context);
  assert.equal(reflected, true);
  assert.equal(run("lin.memory.at(-1)"), "反思：这些经历反复显示我会记住重要发现。");
  assert.equal(run('lin.memoryMeta.at(-1).type'), "reflection");
  assert.deepEqual(JSON.parse(run("JSON.stringify(lin.memoryMeta.at(-1).sourceMemoryIds)")), ["lin-memory-0", "lin-memory-2"]);
  assert.equal(run("lin.lastReflectionMemoryIndex"), 16);
  assert.equal(run("reflectionImportanceSinceLast(lin)"), 0);
});

test("reflection parser keeps structured source validation while allowing prose fallback", () => {
  const { run } = sandbox();
  assert.equal(run('parseReflectionResponse("我认为他们关系很好。只有整理阶段会在真实经历中补来源。").length'), 1);
  assert.equal(run('parseReflectionResponse(JSON.stringify([{ insight: "缺少来源", sourceIndices: [] }])).length'), 1);
  assert.equal(run('parseReflectionResponse(JSON.stringify([{ insight: "有依据", sourceIndices: [3] }]))[0].sourceIndices[0]'), 3);
});

test("reflection parser accepts wrapped, nested, and truncated model prose", () => {
  const { run } = sandbox();
  assert.equal(run('parseReflectionResponse(JSON.stringify({ reflections: [{ insight: JSON.stringify([{ insight: "嵌套的经验总结" }]) }] })).at(-1).insight'), "嵌套的经验总结");
  assert.equal(run('parseReflectionResponse("模型说明：{\\\"insight\\\":\\\"即使JSON被截断，也保留这条经验\\\",\\\"theme\\\":\\\"资源\\\"").at(-1).insight'), "即使JSON被截断，也保留这条经验");
  assert.equal(run('parseReflectionResponse("- 我会先记录水源\\n- 再决定是否远行").length'), 2);
});

test("a single ordinary new memory does not bypass the reflection score threshold", async () => {
  const { context, run } = sandbox();
  run(`
    state.day = 2;
    state.model = { provider: "OpenAI 兼容接口", model: "test-model", endpoint: "https://example.test/v1", apiKey: "session-key" };
    const lin = state.agents[0];
    lin.memory = ["第2日看到一处陌生地形"];
    lin.memoryMeta = [{ id: "lin-memory-0", type: "observation", createdDay: 2, lastAccessDay: 2, importance: 1 }];
    callModelWithFailover = async () => ({ content: "我会记住这处陌生地形，之后再回来确认它的用途。" });
  `);
  await vm.runInContext("reflectOnEligibleAgents([state.agents[0]], state.worldRevision)", context);
  assert.equal(run("state.agents[0].reflectionRecords.length"), 0);
});

test("memory organization creates source-linked topic summaries without changing the action contract", () => {
  const { run } = sandbox();
  run(`
    state.day = 4;
    const lin = state.agents[0];
    appendMemory(lin, "第4日发现水源，确认这里可以饮水");
    appendMemory(lin, "第4日向水源移动并成功饮水");
    organizeAgentMemoryTopics(lin);
    const topics = lin.topicMemories;
    const messages = buildAgentMessages(lin);
  `);
  assert.equal(run("topics.some((topic) => topic.theme === 'survival')"), true);
  assert.equal(run("topics.some((topic) => topic.theme === 'geography')"), true);
  assert.ok(run("topics.find((topic) => topic.theme === 'survival').sourceMemoryIds.length") >= 1);
  assert.match(run("messages[1].content"), /主题记忆/);
  assert.match(run("messages[0].content"), /所有记忆都只是决策依据，不能替你决定行动/);
});

test("structured reflections preserve confidence, goal effect, and raw source ids", async () => {
  const { context, run } = sandbox();
  run(`
    const lin = state.agents[0];
    lin.memory = ["第1日与禾完成交易", "第1日禾没有履行后续承诺", "第1日我因此损失食物", "第1日我记住了这次教训"];
    lin.memoryMeta = lin.memory.map((_, index) => ({ id: "lin-memory-" + index, type: "observation", createdDay: 1, lastAccessDay: 1, importance: 10, sourceMemoryIds: [] }));
    callModelWithFailover = async () => ({ content: JSON.stringify([{ insight: "对方的承诺可能需要先验证。", theme: "社交", confidence: "medium", changedBelief: "我降低了对未验证承诺的信任。", effectOnGoal: "分享资源前先确认对方是否守约。", openQuestion: "下一次交易是否会履行？", sourceIndices: [0, 1, 2] }]) });
  `);
  const reflected = await vm.runInContext("reflectOnAgentMemories(state.agents[0])", context);
  assert.equal(reflected, true);
  assert.equal(run("state.agents[0].reflectionRecords.at(-1).confidence"), "medium");
  assert.equal(run("state.agents[0].reflectionRecords.at(-1).effectOnGoal"), "分享资源前先确认对方是否守约。");
  assert.deepEqual(JSON.parse(run("JSON.stringify(state.agents[0].reflectionRecords.at(-1).sourceMemoryIds)")), ["lin-memory-0", "lin-memory-1", "lin-memory-2"]);
  assert.equal(run("state.agents[0].personalityProfile.evidence.length"), 1);
});

test("reflection prose fallback is stored without being mislabeled as a model outage", async () => {
  const { context, run } = sandbox();
  run(`
    state.day = 2;
    state.model = { provider: "OpenAI 兼容接口", model: "test-model", endpoint: "https://example.test/v1", apiKey: "session-key" };
    const lin = state.agents[0];
    lin.memory = ["第2日发现水源", "第2日确认水源位置", "第2日再次确认水源", "第2日成功饮水"];
    lin.memoryMeta = lin.memory.map((_, index) => ({ id: "lin-memory-" + index, type: "observation", createdDay: 2, lastAccessDay: 2, importance: 10 }));
    callModelWithFailover = async () => ({ content: "我会更加谨慎地确认水源位置，再决定是否继续前进。" });
  `);
  await vm.runInContext("reflectOnEligibleAgents([state.agents[0]], state.worldRevision)", context);
  assert.equal(run("state.pendingModelFailure"), null);
  assert.equal(run("state.agents[0].reflectionRecords.length"), 1);
  assert.match(run("state.agents[0].reflectionRecords.at(-1).sourceValidation"), /inferred/);
});

test("reflection sources accept visible list positions and common structured aliases", async () => {
  const { context, run } = sandbox();
  run(`
    state.day = 2;
    const lin = state.agents[0];
    lin.memory = ["第1日旧经历", "第2日发现水源", "第2日确认水源位置", "第2日再次确认水源", "第2日成功饮水"];
    lin.memoryMeta = lin.memory.map((_, index) => ({ id: "lin-memory-" + index, type: "observation", createdDay: index ? 2 : 1, lastAccessDay: 2, importance: 10 }));
    lin.lastReflectionMemoryIndex = 1;
    lin.lastReflectionDay = 1;
    lin.reflectionCallsToday = 0;
    callModelWithFailover = async () => ({ content: JSON.stringify({ reflections: [{ insight: "近期水源记录相互印证。", theme: "生存", confidence: "high", sources: [0, 1] }] }) });
  `);
  const reflected = await vm.runInContext("reflectOnAgentMemories(state.agents[0], { allowDaily: false })", context);
  assert.equal(reflected, true);
  assert.deepEqual(JSON.parse(run("JSON.stringify(state.agents[0].reflectionRecords.at(-1).sourceMemoryIds)")), ["lin-memory-1", "lin-memory-2"]);
});

test("a paused model failure changes the main control into an explicit retry button", () => {
  const { run } = sandbox();
  run(`
    pauseSimulationForModelFailure(markModelFailure(new Error("连接测试错误"), "第2日行动"));
    const button = document.querySelector("#runWorldBtn");
  `);
  assert.match(run("button.innerHTML"), /重新尝试/);
  assert.equal(run("state.isRunning"), false);
  assert.equal(run("state.pendingModelFailure.phase"), "第2日行动");
});

test("model preferences persist across runs without storing primary or backup API keys", () => {
  const { run, storage } = sandbox();
  run(`
    state.model = { provider: "OpenAI 兼容接口", model: "model-a", embeddingModel: "embed-a", endpoint: "https://example.com/v1", apiKey: "primary-secret" };
    state.modelPool = [{ provider: "千问兼容接口", model: "model-b", endpoint: "https://example.cn/v1", apiKey: "backup-secret" }];
    saveModelPreferences();
    state.model = { ...DEFAULT_MODEL_CONFIG };
    state.modelPool = [];
    loadModelPreferences();
  `);
  const stored = storage.get("yuan-chu-jing-model-preferences-v1");
  assert.ok(stored);
  assert.equal(stored.includes("primary-secret"), false);
  assert.equal(stored.includes("backup-secret"), false);
  assert.equal(run("state.model.model"), "model-a");
  assert.equal(run("state.model.endpoint"), "https://example.com/v1");
  assert.equal(run("state.model.embeddingModel"), "embed-a");
  assert.equal(run("state.model.apiKey"), "");
  assert.equal(run("state.modelPool[0].model"), "model-b");
  assert.equal(run("state.modelPool[0].apiKey"), "");
});

test("backup models reuse the primary API key when their own key is blank", () => {
  const { run } = sandbox();
  run(`
    state.model = { provider: "OpenAI 兼容接口", model: "primary", endpoint: "https://one.example/v1", apiKey: "session-key" };
    state.modelPool = [
      { provider: "OpenAI 兼容接口", model: "backup", endpoint: "https://two.example/v1", apiKey: "" },
      { provider: "自定义端点", model: "other", endpoint: "https://three.example/v1", apiKey: "own-key" },
    ];
    const configs = configuredModels();
  `);
  assert.equal(run("configs[0].apiKey"), "session-key");
  assert.equal(run("configs[1].apiKey"), "session-key");
  assert.equal(run("configs[2].apiKey"), "own-key");
});

test("movement leaves shared directional footprints that expire after five days", () => {
  const { run } = sandbox();
  run(`
    state.day = 3;
    const lin = state.agents[0];
    lin.x = 5; lin.y = 5;
    applyMoves(lin, ["E", "S"]);
    const yao = state.agents[1];
    yao.x = 6; yao.y = 5;
    const local = discoverLocal(yao);
    const visibleFootprints = local.find((cell) => cell.x === 6 && cell.y === 5).足迹;
    const freeDecision = enforceDecision(yao, { action: "observe", moves: [] });
  `);
  assert.equal(run("state.footprints.length"), 2);
  assert.equal(run("state.footprints[0].direction"), "E");
  assert.equal(run("visibleFootprints[0].主人"), "林");
  assert.equal(run("visibleFootprints[0].方向"), "东");
  assert.equal(run("freeDecision.action"), "observe");
  assert.equal(run("freeDecision.moves.length"), 0);
  run("state.day = 8; pruneFootprints()");
  assert.equal(run("state.footprints.length"), 0);
});

test("agent context includes only nearby footprints and keeps response voluntary", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0];
    lin.x = 5; lin.y = 5;
    state.day = 8;
    state.footprints = [
      { agentId: "yao", name: "曜", x: 5, y: 5, fromX: 4, fromY: 5, direction: "E", day: 8 },
      { agentId: "he", name: "禾", x: 12, y: 12, fromX: 11, fromY: 12, direction: "E", day: 8 },
    ];
    const context = JSON.parse(buildAgentMessages(lin)[1].content);
  `);
  assert.equal(run("context.当前及四邻视野[0].足迹.length"), 1);
  assert.equal(run("context.当前及四邻视野[0].足迹[0].主人"), "曜");
  assert.match(run("context.求知欲说明"), /自由选择/);
  assert.match(run("buildAgentMessages(lin)[0].content"), /自行决定跟随、远离或忽略/);
});

test("forage only adds food when the agent ends on a shrub with inventory room", () => {
  const { run } = sandbox();
  run(`
    Math.random = () => 0.5;
    const lin = state.agents[0];
    state.day = 1;
    state.map[lin.y][lin.x + 1] = "shrub";
    executeDecision(lin, { thought: "我要采集野果", moves: ["E"], action: "forage" });
  `);
  assert.equal(run("lin.inventory.food"), 1);
  assert.equal(run('state.map[lin.y][lin.x]'), "shrub");
  assert.equal(run("shrubStageAt(lin.x, lin.y)"), "picked");
  assert.equal(run('lin.status'), "采集野果，食物 +1");
  assert.match(run('state.eventHistory.at(-1).description'), /实际结算：采集野果/);

  run(`
    const yao = state.agents[1];
    state.map[yao.y][yao.x] = "plains";
    executeDecision(yao, { thought: "我要采集野果", moves: [], action: "forage" });
  `);
  assert.equal(run("yao.inventory.food"), 0);
  assert.equal(run("yao.status"), "脚下没有灌木，未采到野果");
  assert.equal(run('state.eventHistory.some((event) => event.title === "曜 未能采集野果")'), true);

  run(`
    const he = state.agents[2];
    he.inventory.coal = 10;
    state.map[he.y][he.x] = "shrub";
    resolveTile(he, "forage");
  `);
  assert.equal(run("he.inventory.food"), 0);
  assert.equal(run('state.map[he.y][he.x]'), "shrub");
  assert.equal(run("he.status"), "背包已满，未采到野果");
  assert.equal(run("shrubStageAt(he.x, he.y)"), "ripe");
});

test("shrubs cycle ripe -> picked -> growing -> ripe after five days", () => {
  const { run } = sandbox();
  run(`
    Math.random = () => 0.5;
    const lin = state.agents[0];
    state.day = 1;
    state.map[lin.y][lin.x] = "shrub";
    markShrubPicked(lin.x, lin.y);
  `);
  assert.equal(run("shrubStageAt(state.agents[0].x, state.agents[0].y)"), "picked");
  assert.equal(run("shrubDaysUntilRipe(state.agents[0].x, state.agents[0].y)"), 5);

  run(`
    state.day = 2;
    state.agents[0].inventory.food = 0;
    resolveTile(state.agents[0], "forage");
  `);
  assert.equal(run("shrubStageAt(state.agents[0].x, state.agents[0].y)"), "growing");
  assert.equal(run("state.agents[0].inventory.food"), 0);
  assert.match(run("state.agents[0].status"), /生长中/);

  run(`
    state.day = 6;
    resolveTile(state.agents[0], "forage");
  `);
  assert.equal(run("state.agents[0].inventory.food"), 1);
  assert.equal(run("shrubStageAt(state.agents[0].x, state.agents[0].y)"), "picked");
});

test("poisoned wild fruit causes bounded nonlethal damage", () => {
  const { run } = sandbox();
  run(`
    Math.random = () => 0;
    const lin = state.agents[0];
    state.day = 1;
    state.map[lin.y][lin.x] = "shrub";
    lin.health = 100;
    resolveTile(lin, "forage");
  `);
  assert.equal(run("lin.health"), 90);
  assert.equal(run("lin.alive"), true);
  assert.match(run("lin.status"), /野果中毒/);
  assert.match(run("state.eventHistory.at(-1).description"), /最多损失20点/);

  run(`
    const yao = state.agents[1];
    state.map[yao.y][yao.x] = "shrub";
    yao.health = 5;
    resolveTile(yao, "forage");
  `);
  assert.equal(run("yao.health"), 1);
  assert.equal(run("yao.alive"), true);
});

test("multi-agent hunting uses arbitrary participant counts and one exclusive picker", () => {
  const { run } = sandbox();
  run(`
    state.day = 2;
    state.map[5][5] = "forest";
    state.agents.slice(0, 3).forEach((agent) => {
      agent.x = 5; agent.y = 5; agent.lastAction = "hunt";
      agent.beastEncounter = { day: 1, x: 5, y: 5, health: 100 };
    });
    resolveBeastEncounters();
  `);
  assert.equal(run("JSON.stringify(state.agents.slice(0, 3).map((agent) => agent.health))"), "[100,100,100]");
  assert.equal(run('state.agents[0].beastEncounter.health'), 40);
  run(`
    state.day = 3;
    state.agents.slice(0, 3).forEach((agent) => { agent.lastAction = "hunt"; });
    resolveBeastEncounters();
  `);
  assert.equal(run('state.droppedItems["5,5"].food'), 11);
  run('resolveTile(state.agents[0], "pickup")');
  assert.equal(run("state.agents[0].inventory.food"), 10);
  run('resolveTile(state.agents[1], "pickup")');
  assert.equal(run("state.agents[1].inventory.food"), 0);
  assert.match(run("state.agents[1].status"), /其他原灵/);
});

test("simultaneous beast-drop pickups choose one distributor and tell peers the remaining amount", () => {
  const { run } = sandbox();
  run(`
    const [lin, yao] = state.agents;
    state.day = 4;
    lin.x = yao.x = 5; lin.y = yao.y = 5;
    lin.inventory = { coal: 0, food: 0, wood: 0, stone: 0, fire: 0 };
    yao.inventory = { coal: 0, food: 0, wood: 0, stone: 0, fire: 0 };
    state.droppedItems["5,5"] = { food: 12, _exclusivePicker: true };
    lin.plannedActions = ["pickup"];
    yao.plannedActions = ["pickup"];
    Math.random = () => 0.99;
    reserveSimultaneousPickups([
      { agent: lin, decision: { actions: [{ action: "pickup" }] } },
      { agent: yao, decision: { actions: [{ action: "pickup" }] } },
    ]);
    resolveTile(lin, "pickup");
    resolveTile(yao, "pickup");
    const info = dropInfoAt(5, 5);
    const modelInput = JSON.parse(buildAgentMessages(yao)[1].content);
  `);
  assert.equal(run('state.droppedItems["5,5"]._claimedBy'), run('state.agents[1].id'));
  assert.equal(run('state.agents[1].inventory.food'), 10);
  assert.equal(run('state.agents[0].inventory.food'), 0);
  assert.equal(run("info.剩余食物"), 2);
  assert.equal(run("state.agents[0].memory.some((item) => item.includes('曜拾取'))"), true);
  assert.equal(run("modelInput.当前及四邻视野.find((cell) => cell.direction === '当前位置').掉落物.剩余食物"), 2);
  assert.equal(run("modelInput.当前及四邻视野.find((cell) => cell.direction === '当前位置').掉落物.已由原灵拾取.名字"), "曜");
});

test("agent prompts explain optional follow bonuses without making follow a combat prerequisite", () => {
  const { run } = sandbox();
  run(`
    const [lin, yao] = state.agents;
    lin.x = 5; lin.y = 5; yao.x = 6; yao.y = 5;
    const input = buildAgentMessages(lin);
  `);
  assert.match(run("input[0].content"), /跟随不是攻击前置条件/);
  assert.match(run("JSON.parse(input[1].content).跟随机会"), /攻击伤害提高20点/);
  assert.match(run("JSON.parse(input[1].content).跟随机会"), /你可以直接战斗/);
});

test("random terrain creates a beast in every connected forest patch with variable stats", () => {
  const { run } = sandbox();
  run("Math.random = () => 0.5; randomizeMap()");
  assert.equal(run("state.beasts.length"), run("forestPatches().length"));
  assert.equal(run("forestPatches().every((patch) => Math.max(...patch.map((cell) => cell.x)) - Math.min(...patch.map((cell) => cell.x)) < 3 && Math.max(...patch.map((cell) => cell.y)) - Math.min(...patch.map((cell) => cell.y)) < 3)"), true);
  assert.equal(run("state.beasts.every((beast) => beast.health >= 60 && beast.health <= 120 && beast.attack >= 40 && beast.attack <= 80)"), true);
  assert.equal(run("state.beasts.every((beast) => state.map[beast.y][beast.x] === 'forest')"), true);
});

test("random terrain also redistributes living agents across safe, unique tiles", () => {
  const { run } = sandbox();
  run(`
    const before = state.agents.filter((agent) => agent.alive !== false).map((agent) => [agent.x, agent.y].join(","));
    Math.random = () => 0.5;
    randomizeMap();
    const living = state.agents.filter((agent) => agent.alive !== false);
    const locations = living.map((agent) => [agent.x, agent.y].join(","));
  `);
  assert.equal(run("new Set(locations).size"), run("locations.length"));
  assert.equal(run("living.every((agent) => state.map[agent.y][agent.x] !== 'forest' && state.map[agent.y][agent.x] !== 'water')"), true);
  assert.equal(run("locations.some((location, index) => location !== before[index])"), true);
  assert.equal(run("living.every((agent) => Object.keys(agent.knownTerrain).length > 0 && agent.beastEncounter === null && agent.combatWith === null)"), true);
});

test("terrain resets clear personal memories and reflection state without adding reset memories", () => {
  const { run } = sandbox();
  run(`
    state.agents.forEach((agent) => {
      agent.memory = ["old experience", "old reflection"];
      agent.memoryMeta = [{ importance: 8 }, { importance: 9 }];
      agent.lastReflectionMemoryIndex = 2;
    });
    state.memoryAccessTurn = 12;
    state.memoryImportanceReviewCursor = 4;
    state.memoryRetrievalContexts.set(state.agents[0].id, { mode: "语义向量" });
    randomizeMap();
  `);
  assert.equal(run("state.agents.every((agent) => agent.memory.every((entry) => !entry.includes('old experience') && !entry.includes('old reflection') && !entry.includes('旧地图记忆已失效') ) && agent.memoryMeta.length === agent.memory.length && agent.lastReflectionMemoryIndex === 0)"), true);
  assert.equal(run("state.memoryAccessTurn === 0 && state.memoryImportanceReviewCursor === 0 && state.memoryRetrievalContexts.size === 0"), true);
  assert.equal(run("state.eventHistory.some((event) => event.description.includes('旧地图记忆已失效'))"), false);

  run(`
    state.agents[0].memory = ["experience after randomization"];
    state.agents[0].memoryMeta = [{ importance: 5 }];
    state.agents[0].lastReflectionMemoryIndex = 1;
    clearMap();
  `);
  assert.equal(run("state.agents.every((agent) => agent.memory.length === 0 && agent.memoryMeta.length === 0 && agent.lastReflectionMemoryIndex === 0)"), true);
});

test("the default map uses compact connected forests too", () => {
  const { run } = sandbox();
  run("createMap()");
  assert.equal(run("forestPatches().length"), 3);
  assert.equal(run("forestPatches().every((patch) => Math.max(...patch.map((cell) => cell.x)) - Math.min(...patch.map((cell) => cell.x)) < 3 && Math.max(...patch.map((cell) => cell.y)) - Math.min(...patch.map((cell) => cell.y)) < 3)"), true);
});

test("solo beast hunting always costs health and beast wounds never regenerate", () => {
  const { run } = sandbox();
  run(`
    state.map[5][5] = "forest";
    state.beasts = [{ id: "beast-a", x: 5, y: 5, health: 100, maxHealth: 100, attack: 40, alive: true }];
    const hunter = state.agents[0]; hunter.x = 5; hunter.y = 5; hunter.lastAction = "hunt";
    state.agents.slice(1).forEach((agent) => { agent.x = 0; agent.y = 0; });
    const healthBefore = hunter.health;
    resolveForestBeasts();
    const healthAfterFirstDay = hunter.health;
    const beastAfterFirstDay = state.beasts[0].health;
    state.day += 1;
    resolveForestBeasts();
  `);
  assert.equal(run("healthBefore - healthAfterFirstDay"), 20);
  assert.equal(run("beastAfterFirstDay"), 80);
  assert.equal(run("state.beasts[0].health"), 60);
  assert.equal(run("hunter.health"), 60);
});

test("cooperation reduces or removes beast damage while hunters still deal cumulative damage", () => {
  const { run } = sandbox();
  run(`
    state.map[5][5] = "forest";
    state.beasts = [{ id: "beast-a", x: 5, y: 5, health: 100, maxHealth: 100, attack: 40, alive: true }];
    const hunters = state.agents.slice(0, 2);
    hunters.forEach((agent) => { agent.x = 5; agent.y = 5; agent.lastAction = "hunt"; });
    state.agents.slice(2).forEach((agent) => { agent.x = 0; agent.y = 0; });
    const healthBefore = hunters[0].health;
    resolveForestBeasts();
  `);
  assert.equal(run("hunters[0].health"), run("healthBefore"));
  assert.equal(run("state.beasts[0].health"), 60);
});

test("a beast follows a visible footprint by at most one tile", () => {
  const { run } = sandbox();
  run(`
    [5, 6, 7, 8].forEach((x) => { state.map[5][x] = "forest"; });
    state.beasts = [{ id: "beast-a", x: 5, y: 5, health: 80, maxHealth: 100, attack: 50, alive: true }];
    const target = state.agents[0]; target.x = 8; target.y = 5;
    state.agents.slice(1).forEach((agent) => { agent.x = 0; agent.y = 0; });
    state.footprints = [{ agentId: target.id, name: target.name, x: 6, y: 5, fromX: 5, fromY: 5, direction: "E", day: state.day }];
    resolveForestBeasts();
  `);
  assert.equal(run("state.beasts[0].x"), 6);
  assert.equal(run("state.beasts[0].health"), 80);
  assert.equal(run("state.agents[0].health"), 100);
});

test("a beast resumes random walking after footprints expire and attacks an agent on its tile", () => {
  const { run } = sandbox();
  run(`
    state.day = 6;
    state.beasts = [{ id: "beast-a", x: 5, y: 5, health: 80, maxHealth: 100, attack: 50, alive: true }];
    const target = state.agents[0]; target.x = 5; target.y = 6; target.lastAction = "observe"; target.dayActions = [];
    state.agents.slice(1).forEach((agent) => { agent.x = 0; agent.y = 0; });
    state.footprints = [{ agentId: target.id, name: target.name, x: 6, y: 5, fromX: 5, fromY: 5, direction: "E", day: 0 }];
    Math.random = () => 0;
    resolveForestBeasts();
    state.beasts[0].x = 5; state.beasts[0].y = 6;
    resolveForestBeasts();
  `);
  assert.equal(run("state.beasts[0].x"), 5);
  assert.equal(run("state.beasts[0].y"), 6);
  assert.equal(run("state.agents[0].health"), 70);
  assert.equal(run("state.footprints.length"), 0);
});

test("agent context reports visible beast stats and the cooperative damage formula", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0];
    state.map[lin.y][lin.x] = "forest";
    state.beasts = [{ id: "beast-a", x: lin.x, y: lin.y, health: 73, maxHealth: 90, attack: 55, alive: true }];
    const messages = buildAgentMessages(lin);
  `);
  assert.equal(run("JSON.parse(messages[1].content).当前及四邻视野[0].野兽.生命值"), 73);
  assert.equal(run("JSON.parse(messages[1].content).当前及四邻视野[0].野兽.攻击力"), 55);
  assert.equal(run("state.agents[0].knownFacts.some((fact) => fact.includes('合作讨伐的触发条件'))"), true);
  assert.match(run("messages[0].content"), /同一轮.*同一格.*hunt或fight_fire/);
  assert.match(run("messages[0].content"), /野兽攻击力-20×n/);
  assert.doesNotMatch(run("messages[0].content"), /野兽生命值为100/);
});

test("adjacent beasts are surfaced as an immediate crisis", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0];
    state.beasts = [{ id: "beast-adjacent", x: lin.x + 1, y: lin.y, health: 70, maxHealth: 90, attack: 55, alive: true }];
    const messages = buildAgentMessages(lin);
    const adjacent = JSON.parse(messages[1].content).当前及四邻视野.find((cell) => cell.野兽);
  `);
  assert.equal(run("adjacent.野兽.生命值"), 70);
  assert.equal(run("adjacent.野兽.最高生命值"), 90);
  assert.equal(run("adjacent.野兽.攻击力"), 55);
  assert.match(run("adjacent.威胁提示"), /主动攻击/);
  assert.match(run("messages[0].content"), /同格或相邻野兽时.*当前重大危机/);
  assert.match(run("demoThought(lin)"), /相邻野兽.*(?:下一轮主动攻击|移动到野兽格)/);
});

test("same-tile beast context explains cooperation without overriding the agent's choice", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0]; const yao = state.agents[1];
    yao.x = lin.x + 1; yao.y = lin.y;
    state.beasts = [{ id: "beast-coop", x: lin.x, y: lin.y, health: 90, maxHealth: 90, attack: 60, alive: true }];
    proposed = { thought: "我先和曜对话。", dialogue: true, dialogueMessage: { direction: "E", content: "一起想办法吗？" }, actions: [], action: "observe" };
    guarded = survivalOverride(lin, proposed);
    modelInput = JSON.parse(buildAgentMessages(lin)[1].content);
  `);
  assert.equal(run("guarded.dialogue"), true);
  assert.equal(run("guarded.action"), "observe");
  assert.match(run("modelInput.野兽应对建议"), /可以选择dialogue=true、hunt、fight_fire或其他行动/);
  assert.match(run("demoThought(lin)"), /合作需要双方/);
});

test("an adjacent ally can move onto the beast tile and join the same-round hunt", () => {
  const { run } = sandbox();
  run(`
    state.day = 1;
    const lin = state.agents[0]; const yao = state.agents[1];
    lin.x = 5; lin.y = 5; yao.x = 4; yao.y = 5;
    state.agents.slice(2).forEach((agent) => { agent.x = 0; agent.y = 0; });
    state.beasts = [{ id: "beast-plan", x: 5, y: 5, health: 100, maxHealth: 100, attack: 60, alive: true }];
    lin.beastEncounter = { day: 0, x: 5, y: 5, health: 100, attack: 60 };
    yao.beastEncounter = { day: 0, x: 4, y: 5, health: 100, attack: 60 };
    executeDecision(lin, { actions: [{ action: "hunt" }], moves: [], action: "hunt" }, { prepared: true, deferEncounter: true });
    executeDecision(yao, { actions: ["E", { action: "hunt" }], moves: [], action: "hunt" }, { prepared: true, deferEncounter: true });
    lin.dayActions = ["hunt"]; lin.lastAction = "hunt";
    yao.dayActions = ["hunt"]; yao.lastAction = "hunt";
    resolveBeastEncounters();
  `);
  assert.equal(run("state.agents[1].x"), 5);
  assert.equal(run("lin.beastEncounter.health"), 60);
  assert.match(run("state.eventHistory.at(-1).description"), /野兽剩余60点生命/);
});

test("fire hunting has a separate undisclosed high-drop rule and does not teach bystanders the recipe", () => {
  const { run } = sandbox();
  run(`
    state.day = 2;
    state.map[4][4] = "forest";
    const fireUser = state.agents[0]; const bystander = state.agents[1];
    [fireUser, bystander].forEach((agent) => { agent.x = 4; agent.y = 4; agent.beastEncounter = { day: 1, x: 4, y: 4, health: 100 }; });
    fireUser.lastAction = "fight_fire";
    fireUser.inventory.fire = 1;
    fireUser.knownFacts.push("火可以轻松战胜野兽，并获得更多食物");
    bystander.lastAction = "hunt";
    resolveBeastEncounters();
  `);
  assert.equal(run('state.droppedItems["4,4"].food'), 14);
  assert.equal(run('state.agents[0].inventory.fire'), 0);
  assert.equal(run('state.agents[1].knownFacts.includes(FIRE_RECIPE_FACT)'), false);
});

test("escaping leaves a pursuit relationship and nearby witnesses remember the attack", () => {
  const { run } = sandbox();
  run(`
    state.day = 1;
    const attacker = state.agents[0]; const target = state.agents[1]; const witness = state.agents[2];
    attacker.x = 5; attacker.y = 5; target.x = 6; target.y = 5; witness.x = 5; witness.y = 4;
    resolveAgentCombat(attacker, { action: "attack", target: target.id });
    state.day = 2;
    resolveAgentCombat(target, { action: "flee", target: attacker.id });
  `);
  assert.equal(run('state.agents[1].combatWith'), null);
  assert.equal(run('state.agents[0].combatWith'), "yao");
  assert.match(run('state.agents[1].memory.at(-1)'), /攻击/);
  assert.match(run('state.agents[2].memory.at(-1)'), /目睹/);
});

test("coal alone does not reveal the fire recipe; carrying coal and wood does", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0];
    state.day = 1;
    state.map[lin.y][lin.x] = "coal";
    resolveTile(lin, "mine");
  `);
  assert.equal(run('lin.knownFacts.includes(FIRE_RECIPE_FACT)'), false);
  assert.equal(run('buildAgentMessages(lin)[0].content.includes(FIRE_RECIPE_FACT)'), false);
  assert.equal(run('buildAgentMessages(lin)[1].content.includes(FIRE_RECIPE_FACT)'), false);
  assert.equal(run('buildAgentMessages(lin)[0].content.includes("craft_fire")'), false);

  run('state.map[lin.y][lin.x] = "forest"; resolveTile(lin, "chop")');
  assert.equal(run('lin.inventory.coal'), 1);
  assert.equal(run('lin.inventory.wood'), 1);
  assert.equal(run('lin.knownFacts.includes(FIRE_RECIPE_FACT)'), true);
  assert.equal(run('buildAgentMessages(lin)[0].content.includes("craft_fire")'), true);
});

test("legacy coal-only fire knowledge is removed from saved agents", () => {
  const { run } = sandbox();
  assert.equal(run('ensureAgentData({ id: "old", name: "旧存档", knownFacts: [FIRE_RECIPE_FACT], inventory: { coal: 1 } }).knownFacts.includes(FIRE_RECIPE_FACT)'), false);
});

test("same-tile and four-neighbor encounters are mutual, private, and not spammed", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0]; const yao = state.agents[1]; const he = state.agents[2];
    yao.x = lin.x; yao.y = lin.y;
    he.x = lin.x + 1; he.y = lin.y + 1;
    observeEncounters();
  `);
  assert.equal(run("lin.knownAgents.yao.name"), "曜");
  assert.equal(run("yao.knownAgents.lin.name"), "林");
  assert.equal(run("Object.keys(he.knownAgents).length"), 0);
  assert.equal(run('JSON.parse(buildAgentMessages(lin)[1].content).当前及四邻视野[0].原灵[0].id'), "yao");
  assert.equal(run('state.eventHistory.filter((event) => event.title.includes("相遇")).length'), 1);
  assert.equal(run("lin.memory.length"), 1);
  run("observeEncounters(); observeEncounters()");
  assert.equal(run("lin.memory.length"), 1);
  run("yao.x = lin.x + 5; observeEncounters()");
  assert.equal(run('JSON.parse(buildAgentMessages(lin)[1].content).眼前可见的其他原灵.length'), 0);
  assert.equal(run("lin.knownAgents.yao.name"), "曜");
  run("yao.x = lin.x + 1; observeEncounters()");
  assert.equal(run("lin.memory.length"), 2);
});

test("crossing paths during sequential daily execution do not create a false encounter", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0]; const yao = state.agents[1];
    lin.x = 5; lin.y = 5; yao.x = 7; yao.y = 5;
    lin.visibleAgentIds = []; yao.visibleAgentIds = [];
    executeDecision(lin, { thought: "向东移动。", moves: ["E", "E"], action: "observe" }, { deferEncounter: true });
    executeDecision(yao, { thought: "向西移动。", moves: ["W", "W"], action: "observe" }, { deferEncounter: true });
    observeEncounters();
  `);
  assert.equal(run("lin.x"), 7);
  assert.equal(run("yao.x"), 5);
  assert.equal(run("lin.knownAgents.yao"), undefined);
  assert.equal(run("yao.knownAgents.lin"), undefined);
  assert.equal(run("lin.memory.some((entry) => entry.includes('相遇') || entry.includes('见到'))"), false);
  assert.equal(run("yao.memory.some((entry) => entry.includes('相遇') || entry.includes('见到'))"), false);
});

test("player placement immediately records both agents seeing one another", () => {
  const { run } = sandbox();
  run(`
    updatePlacementUi = () => {};
    const lin = state.agents[0]; const yao = state.agents[1];
    state.activeAgentId = yao.id;
    placeActiveAgent({ dataset: { x: lin.x, y: lin.y } });
  `);
  assert.equal(run("lin.visibleAgentIds.includes('yao')"), true);
  assert.equal(run("yao.visibleAgentIds.includes('lin')"), true);
});

test("neighbors see identity, not one another's inventory, health, or private memories", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0]; const yao = state.agents[1];
    yao.x = lin.x + 1; yao.y = lin.y;
    yao.memory.push("yao-secret"); yao.inventory.food = 5;
    const input = JSON.parse(buildAgentMessages(lin)[1].content);
  `);
  assert.equal(run("input.眼前可见的其他原灵[0].id"), "yao");
  assert.equal(run("JSON.stringify(input).includes('yao-secret')"), false);
  assert.equal(run("'背包' in input.眼前可见的其他原灵[0]"), false);
  assert.equal(run("'生命值' in input.眼前可见的其他原灵[0]"), false);
});

test("spoken claims are visible to players but stay private, unverified, and local", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0]; const yao = state.agents[1]; const he = state.agents[2];
    yao.x = lin.x; yao.y = lin.y + 1;
    routeMessage(lin, { to: "yao", content: "我有食物，那里有水。" });
  `);
  assert.equal(run("yao.inbox.at(-1).fromId"), "lin");
  assert.equal(run("he.inbox.length"), 0);
  assert.equal(run("Object.keys(yao.knownTerrain).length"), 0);
  assert.match(run("state.eventHistory.at(-1).description"), /我有食物/);
  run('routeMessage(lin, { to: "he", content: "隔空消息" })');
  assert.equal(run("he.inbox.length"), 0);
});

test("directional speech reaches every agent occupying the addressed neighboring tile", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0]; const yao = state.agents[1]; const he = state.agents[2];
    yao.x = lin.x + 1; yao.y = lin.y; he.x = yao.x; he.y = yao.y;
    routeMessage(lin, { direction: "E", content: "有人在吗？" });
  `);
  assert.equal(run("yao.inbox.at(-1).content"), "有人在吗？");
  assert.equal(run("he.inbox.at(-1).content"), "有人在吗？");
  assert.equal(run("state.agents[3].inbox.length"), 0);
});

test("mutual voluntary dialogue calls the recipient for replies and stops immediately on end", async () => {
  const { run, context } = sandbox();
  const replies = [
    JSON.stringify({ thought: "我愿意回答。", dialogue: true, dialogue_status: "continue", dialogueMessage: { direction: "W", content: "我在找水。" } }),
    JSON.stringify({ thought: "我想先结束交流。", dialogue: true, dialogue_status: "end" }),
  ];
  const prompts = [];
  context.dialogueModel = async (messages) => { prompts.push(messages); return { content: replies.shift(), debug: {} }; };
  run(`
    const lin = state.agents[0]; const yao = state.agents[1];
    yao.x = lin.x + 1; yao.y = lin.y;
    state.day = 1;
    callModel = dialogueModel;
    firstDecision = { dialogue: true, dialogueStatus: "continue", dialogueMessage: { direction: "E", content: "你在找什么？" } };
    secondDecision = { dialogue: true, dialogueStatus: "continue", dialogueMessage: { direction: "W", content: "我在找什么？" } };
  `);
  await run("runDialoguePair(lin, yao, firstDecision)");
  assert.equal(prompts.length, 2);
  assert.equal(run("lin.actionsUsed"), 0);
  assert.equal(run("yao.actionsUsed"), 0);
  assert.match(run("lin.dayActionDetails.join(' ')"), /不占行动点/);
  assert.equal(run("lin.inbox.length + yao.inbox.length"), 2);
  assert.equal(run("yao.inbox[0].content"), "你在找什么？");
  assert.equal(run("lin.inbox.at(-1).content"), "我在找水。");
  assert.match(prompts[0][1].content, /你在找什么/);
  assert.match(run("lin.memory.join(' ')"), /我在找水/);
});

test("established dialogue delivers replies to the agreed partner even when the response direction is stale", async () => {
  const { run, context } = sandbox();
  context.dialogueModel = async () => ({
    content: JSON.stringify({ thought: "我已经收到你的消息。", dialogue: true, dialogue_status: "end", dialogueMessage: { direction: "N", content: "我在这里，可以继续交流。" } }),
    debug: {},
  });
  run(`
    const lin = state.agents[0]; const yao = state.agents[1];
    yao.x = lin.x + 1; yao.y = lin.y; state.day = 1;
    callModel = dialogueModel;
    firstDecision = { dialogue: true, dialogueMessage: { direction: "E", content: "我们已经连上了。" } };
  `);
  await run("runDialoguePair(lin, yao, firstDecision)");
  assert.equal(run("lin.inbox.at(-1).content"), "我在这里，可以继续交流。");
  assert.doesNotMatch(run("state.eventHistory.map((event) => event.title).join(' ')"), /未能传达话语/);
});

test("the same pair can only start one dialogue during a day", async () => {
  const { run, context } = sandbox();
  let calls = 0;
  context.endDialogueModel = async () => {
    calls += 1;
    return { content: JSON.stringify({ thought: "这次交流到此为止。", dialogue: false, dialogue_status: "end" }), debug: {} };
  };
  run(`
    const lin = state.agents[0]; const yao = state.agents[1];
    yao.x = lin.x + 1; yao.y = lin.y; state.day = 1;
    callModel = endDialogueModel;
    plans = [
      { agent: lin, decision: { dialogue: true, dialogueMessage: { direction: "E", content: "聊聊吗？" } } },
      { agent: yao, decision: { dialogue: true, dialogueMessage: { direction: "W", content: "可以。" } } },
    ];
  `);
  await run("processDialogues(plans)");
  await run("processDialogues(plans)");
  assert.equal(calls, 1);
  assert.equal(run("state.dialoguePairsToday.length"), 1);
});

test("empty trade proposal placeholders are ignored during dialogue", () => {
  const { run } = sandbox();
  run(`parsed = parseDecision(JSON.stringify({ dialogue: true, dialogueMessage: { direction: "HERE", content: "你好" }, tradeProposal: { offer: {}, request: {} } }))`);
  assert.equal(run("parsed.tradeProposal"), null);
});

test("one-sided invitation is delivered without consuming action points and requests a replacement plan", async () => {
  const { run, context } = sandbox();
  let calls = 0;
  context.dialogueModel = async () => { calls += 1; return { content: "{}", debug: {} }; };
  run(`
    const lin = state.agents[0]; const yao = state.agents[1];
    yao.x = lin.x + 1; yao.y = lin.y;
    callModel = dialogueModel;
    plans = [
      { agent: lin, decision: { dialogue: true, dialogueMessage: { direction: "E", content: "愿意聊聊吗？" } } },
      { agent: yao, decision: { dialogue: false } },
    ];
  `);
  const result = await run("processDialogues(plans)");
  assert.equal(calls, 0);
  assert.equal(run("lin.actionsUsed"), 0);
  assert.equal(run("yao.actionsUsed"), 0);
  assert.equal(run("yao.inbox.at(-1).content"), "愿意聊聊吗？");
  assert.match(run("yao.memory.join(' ')"), /愿意聊聊吗/);
  assert.equal(await result.replanAgents.has("lin"), true);
  assert.equal(await result.replanAgents.has("yao"), false);
});

test("direct trade actions are rejected by model parsing and absent from its action menu", () => {
  const { run } = sandbox();
  run(`
    lin = state.agents[0];
    directTrade = parseDecision(JSON.stringify({ action: "trade", target: "yao", exchange: { offer: { food: 1 } } }));
    embeddedTrade = parseDecision(JSON.stringify({ actions: [{ action: "trade", target: "yao" }] }));
    menu = buildAgentMessages(lin)[0].content;
  `);
  assert.equal(run("directTrade.action"), "observe");
  assert.equal(run("embeddedTrade.actions.length"), 0);
  assert.doesNotMatch(run("menu.match(/action\\\":\\\"([^\\\"]+)\\\"/)[1]"), /trade/);
  assert.match(run("menu"), /trade不是可直接调用的action/);
});

test("a trade is settled only after explicit acceptance during voluntary dialogue", async () => {
  const { run, context } = sandbox();
  context.dialogueModel = async () => ({
    content: JSON.stringify({ thought: "条件可以接受。", dialogue: false, dialogue_status: "end", dialogueMessage: { direction: "W", content: "成交。" }, tradeDecision: "accept" }),
    debug: {},
  });
  run(`
    const lin = state.agents[0]; const yao = state.agents[1];
    yao.x = lin.x + 1; yao.y = lin.y; state.day = 1;
    lin.inventory.stone = 1; yao.inventory.food = 1;
    callModel = dialogueModel;
    firstDecision = { dialogue: true, dialogueMessage: { direction: "E", content: "用一份石料换食物可以吗？" }, tradeProposal: { offer: { stone: 1 }, request: { food: 1 } } };
  `);
  await run("runDialoguePair(lin, yao, firstDecision)");
  assert.equal(run("lin.inventory.food"), 1);
  assert.equal(run("lin.inventory.stone"), 0);
  assert.equal(run("yao.inventory.stone"), 1);
  assert.equal(run("yao.inventory.food"), 0);
  assert.equal(run("lin.actionsUsed + yao.actionsUsed"), 0);
  assert.match(run("lin.dayActionDetails.join(' ')"), /完成交易/);
});

test("one dialogue cannot settle the same trade twice when both sides send proposals", async () => {
  const { run, context } = sandbox();
  const replies = [
    JSON.stringify({ thought: "我接受，同时提出反向条件。", dialogue: true, dialogue_status: "continue", dialogueMessage: { direction: "W", content: "成交，也用食物换石料。" }, tradeDecision: "accept", tradeProposal: { offer: { food: 1 }, request: { stone: 1 } } }),
    JSON.stringify({ thought: "对话结束。", dialogue: false, dialogue_status: "end" }),
  ];
  context.dialogueModel = async () => ({ content: replies.shift(), debug: {} });
  run(`
    const lin = state.agents[0]; const yao = state.agents[1];
    yao.x = lin.x + 1; yao.y = lin.y; state.day = 1;
    lin.inventory.stone = 1; yao.inventory.food = 1;
    callModel = dialogueModel;
    firstDecision = { dialogue: true, dialogueMessage: { direction: "E", content: "用石料换食物。" }, tradeProposal: { offer: { stone: 1 }, request: { food: 1 } } };
  `);
  await run("runDialoguePair(lin, yao, firstDecision)");
  assert.equal(run("lin.inventory.stone"), 0);
  assert.equal(run("lin.inventory.food"), 1);
  assert.equal(run("yao.inventory.stone"), 1);
  assert.equal(run("yao.inventory.food"), 0);
});

test("the opposite invitation cannot reopen a completed pair on the same day", async () => {
  const { run, context } = sandbox();
  let calls = 0;
  context.endDialogueModel = async () => {
    calls += 1;
    return { content: JSON.stringify({ thought: "到此为止。", dialogue: false, dialogue_status: "end" }), debug: {} };
  };
  run(`
    const lin = state.agents[0]; const yao = state.agents[1];
    yao.x = lin.x + 1; yao.y = lin.y; state.day = 1;
    callModel = endDialogueModel;
    firstDecision = { dialogue: true, dialogueMessage: { direction: "E", content: "先聊一次。" } };
    secondDecision = { dialogue: true, dialogueMessage: { direction: "W", content: "我也发起一次。" } };
  `);
  await run("runDialoguePair(lin, yao, firstDecision)");
  await run("runDialoguePair(yao, lin, secondDecision)");
  assert.equal(calls, 1);
  assert.equal(run("state.dialoguePairsToday.length"), 1);
});

test("a unilateral invite gets a second action plan while the recipient keeps its first plan", async () => {
  const { run, context } = sandbox();
  const calls = [];
  context.planForDay = async (agent, options) => {
    calls.push({ id: agent.id, options });
    if (options.actionAfterInvitation) return { thought: "邀请没有得到回应，我向东移动。", dialogue: false, actions: ["E"], action: "explore" };
    if (agent.id === "lin") return { thought: "我想问问曜是否愿意交谈。", dialogue: true, dialogueMessage: { direction: "E", content: "愿意聊聊吗？" }, actions: ["W"], action: "rest" };
    return { thought: "我先休息。", dialogue: false, action: "rest", actions: [{ action: "rest" }] };
  };
  run(`
    const lin = state.agents[0]; const yao = state.agents[1];
    yao.x = lin.x + 1; yao.y = lin.y;
    requestAgentDecision = planForDay;
    state.isRunning = true;
  `);
  const startX = run("lin.x");
  const day = run("runSimulationDay()");
  await day;
  run("state.isRunning = false");
  assert.equal(calls.filter((call) => call.id === "lin").length, 2);
  assert.equal(calls.filter((call) => call.options?.actionAfterInvitation).length, 1);
  assert.equal(calls.filter((call) => call.id === "yao").length, 1);
  assert.equal(run("lin.x"), startX + 1);
  assert.equal(run("lin.actionsUsed"), 1);
  assert.equal(run("yao.actionsUsed"), 1);
  assert.equal(run("yao.inbox.filter((message) => message.content === '愿意聊聊吗？').length"), 1);
});

test("mutual dialogue gives both agents a replacement plan before their actions", async () => {
  const { run, context } = sandbox();
  context.calls = [];
  run(`
    const lin = state.agents[0]; const yao = state.agents[1];
    yao.x = lin.x + 1; yao.y = lin.y;
    state.isRunning = true;
    requestAgentDecision = async (agent, options = {}) => {
      calls.push({ id: agent.id, options });
      if (options.actionAfterInvitation) return { thought: "对话结束后我选择休息。", dialogue: false, action: "rest", actions: [{ action: "rest" }] };
      if (["lin", "yao"].includes(agent.id)) return { thought: "我愿意交流。", dialogue: true, dialogueMessage: { direction: agent.id === "lin" ? "E" : "W", content: "聊聊吧。" }, action: "observe", actions: [] };
      return { thought: "我先观察。", dialogue: false, action: "observe", actions: [] };
    };
    callModel = async () => JSON.stringify({ thought: "先到这里。", dialogue: false, dialogue_status: "end" });
  `);
  await run("runSimulationDay()");
  run("state.isRunning = false");
  assert.equal(run("calls.filter((call) => call.options.actionAfterInvitation).length"), 2);
  assert.equal(run("state.agents[0].actionsUsed"), 1);
  assert.equal(run("state.agents[1].actionsUsed"), 1);
  assert.ok(run("state.agents[0].dayActionDetails.some((item) => item.includes('结束对话'))"));
});

test("starving agents may ask, trade, attack, or leave rather than be forced to forage", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0]; const yao = state.agents[1];
    yao.x = lin.x + 1; yao.y = lin.y;
    lin.hunger = 0; lin.health = 100;
  `);
  for (const action of ["attack", "flee", "give", "reject_trade"]) {
    assert.equal(run(`survivalOverride(lin, { action: "${action}", target: "yao", moves: [] }).action`), action);
  }
});

test("gifts transfer only real items and cannot go to a distant agent", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0]; const yao = state.agents[1];
    yao.x = lin.x + 1; yao.y = lin.y; lin.inventory.food = 2;
    resolveSocialAction(lin, parseDecision(JSON.stringify({ action: "give", target: "yao", items: { food: 1 } })));
  `);
  assert.equal(run("lin.inventory.food"), 1);
  assert.equal(run("yao.inventory.food"), 1);
  run('resolveSocialAction(lin, { action: "give", target: "yao", items: { food: 2 } })');
  assert.equal(run("lin.inventory.food + yao.inventory.food"), 2);
  run('yao.x += 5; resolveSocialAction(lin, { action: "give", target: "yao", items: { food: 1 } })');
  assert.equal(run("lin.inventory.food"), 1);
});

test("trade requires consent and exchanges atomically even when both bags are full", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0]; const yao = state.agents[1];
    yao.x = lin.x + 1; yao.y = lin.y;
    lin.inventory.stone = 10; yao.inventory.food = 10;
    resolveSocialAction(lin, { action: "trade", target: "yao", exchange: { offer: { stone: 1 }, request: { food: 1 } } });
  `);
  assert.equal(run("lin.inventory.stone"), 10);
  assert.equal(run("yao.inventory.food"), 10);
  run('const offerId = yao.incomingOffers[0].id; resolveSocialAction(yao, { action: "accept_trade", offerId })');
  assert.equal(run("lin.inventory.food"), 1);
  assert.equal(run("lin.inventory.stone"), 9);
  assert.equal(run("yao.inventory.food"), 9);
  assert.equal(run("yao.inventory.stone"), 1);
  run('resolveSocialAction(yao, { action: "accept_trade", offerId })');
  assert.equal(run("lin.inventory.food"), 1);
});

test("trade can be declined, expire, or fail to honor a false offer without minting items", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0]; const yao = state.agents[1];
    yao.x = lin.x; yao.y = lin.y;
    resolveSocialAction(lin, { action: "trade", target: "yao", exchange: { offer: { food: 5 }, request: {} } });
  `);
  assert.equal(run("yao.inventory.food"), 0);
  assert.equal(run("yao.incomingOffers.length"), 1);
  assert.doesNotMatch(run("lin.status"), /物品不足/);
  run(`
    resolveSocialAction(lin, { action: "trade", target: "yao", exchange: { offer: {}, request: { food: 1 } } });
    resolveSocialAction(yao, { action: "reject_trade", offerId: yao.incomingOffers[0].id });
  `);
  assert.equal(run("yao.incomingOffers.length"), 0);
  assert.equal(run("yao.status"), "拒绝了交易");
  run(`
    resolveSocialAction(lin, { action: "trade", target: "yao", exchange: { offer: {}, request: { food: 1 } } });
    state.day += 4;
  `);
  assert.equal(run("activeTradeOffers(yao).length"), 0);
});

test("a deceptive trade proposal does not reveal or mint inventory when accepted", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0]; const yao = state.agents[1];
    yao.x = lin.x + 1; yao.y = lin.y;
    resolveSocialAction(lin, { action: "trade", target: "yao", exchange: { offer: { coal: 3 }, request: { food: 1 } } });
    const offerId = yao.incomingOffers[0].id;
    resolveSocialAction(yao, { action: "accept_trade", offerId });
  `);
  assert.equal(run("lin.inventory.coal"), 0);
  assert.equal(run("yao.inventory.food"), 0);
  assert.match(run("yao.status"), /交易未完成/);
  assert.doesNotMatch(run("yao.status"), /背包|煤炭|食物/);
});

test("an accepted false trade can deliver a different real item and records the deception", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0]; const yao = state.agents[1];
    yao.x = lin.x + 1; yao.y = lin.y;
    lin.inventory.coal = 1; yao.inventory.food = 1;
    resolveSocialAction(lin, { action: "trade", target: "yao", exchange: { offer: { food: 1 }, request: { food: 1 }, actualOffer: { coal: 1 } }, actualOfferSpecified: true });
    const publicOffer = activeTradeOffers(yao)[0];
    const offerId = yao.incomingOffers[0].id;
    resolveSocialAction(yao, { action: "accept_trade", offerId });
    leakedActualOffer = Object.hasOwn(publicOffer, "actualOffer");
  `);
  assert.equal(run("leakedActualOffer"), false);
  assert.equal(run("lin.inventory.coal"), 0);
  assert.equal(run("lin.inventory.food"), 1);
  assert.equal(run("yao.inventory.food"), 0);
  assert.equal(run("yao.inventory.coal"), 1);
  assert.match(run("yao.status"), /交付与承诺不符/);
  assert.match(run("yao.memory.at(-1)"), /实际交付煤炭1份/);
});

test("an accepted false trade may deliver nothing while the requested item still changes hands", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0]; const yao = state.agents[1];
    yao.x = lin.x + 1; yao.y = lin.y;
    yao.inventory.food = 1;
    resolveSocialAction(lin, { action: "trade", target: "yao", exchange: { offer: { food: 1 }, request: { food: 1 } } });
    resolveSocialAction(yao, { action: "accept_trade", offerId: yao.incomingOffers[0].id });
  `);
  assert.equal(run("lin.inventory.food"), 1);
  assert.equal(run("yao.inventory.food"), 0);
  assert.match(run("yao.status"), /交付与承诺不符/);
});

test("model instructions leave attacks and deceptive trades as voluntary options", () => {
  const { run } = sandbox();
  assert.match(run("buildAgentMessages(state.agents[0])[0].content"), /虚构的多人生存策略游戏/);
  assert.match(run("buildAgentMessages(state.agents[0])[0].content"), /不要默认选择最友善或最保守的选项/);
  assert.match(run("buildAgentMessages(state.agents[0])[0].content"), /privateIntent/);
  run(`
    const lin = state.agents[0]; const yao = state.agents[1];
    lin.health = 20; lin.combatWith = yao.id; yao.combatWith = lin.id;
    attackDecision = survivalOverride(lin, { action: "attack", target: yao.id, moves: [] });
  `);
  assert.equal(run("attackDecision.action"), "attack");
});

test("dialogue trade may settle after the agents separate, then closes with the dialogue window", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0]; const yao = state.agents[1];
    yao.x = lin.x + 1; yao.y = lin.y; state.day = 1;
    lin.inventory.food = 1; yao.inventory.stone = 1;
    lin.dialogueMode = true; yao.dialogueMode = true;
    proposal = { offer: { food: 1 }, request: { stone: 1 } };
    resolveSocialAction(lin, { action: "trade", target: "yao", exchange: proposal, dialogueId: "dialogue-1" });
    yao.x += 3;
    resolveSocialAction(yao, { action: "accept_trade", offerId: yao.incomingOffers[0].id });
  `);
  assert.equal(run("lin.inventory.stone"), 1);
  assert.equal(run("yao.inventory.food"), 1);
  run("lin.dialogueMode = false; yao.dialogueMode = false");
  assert.equal(run("activeTradeOffers(yao).length"), 0);
});

test("model completion speed cannot move an agent before the others have observed it", async () => {
  const { run, context } = sandbox();
  const pending = [];
  context.modelRequest = (messages) => new Promise((resolve) => pending.push({ messages, resolve }));
  run(`
    const lin = state.agents[0]; const yao = state.agents[1];
    yao.x = lin.x + 1; yao.y = lin.y;
    callModel = modelRequest;
    state.isRunning = true;
  `);
  const initialX = run("lin.x");
  const day = run("runSimulationDay()");
  const agentCount = run("state.agents.length");
  assert.equal(pending.length, agentCount);
  pending[0].resolve(JSON.stringify({ thought: "离开", action: "explore", moves: ["W", "W", "W"] }));
  await Promise.resolve(); await Promise.resolve();
  assert.equal(run("lin.x"), initialX);
  const yaoInput = JSON.parse(pending[1].messages[1].content);
  assert.equal(yaoInput.眼前可见的其他原灵[0].id, "lin");
  pending[1].resolve(JSON.stringify({ action: "observe", moves: [] }));
  pending.slice(2).forEach(({ resolve }) => resolve(JSON.stringify({ action: "observe", moves: [] })));
  run("state.isRunning = false");
  await day;
  assert.equal(run("lin.x"), initialX - 3);
  assert.equal(run("lin.inbox.length"), 0);
});

test("next day waits for every request and schedules exactly 3500ms later", async () => {
  const { run, context, timers } = sandbox();
  const resolvers = [];
  context.waitForDecision = () => new Promise((resolve) => resolvers.push(resolve));
  run('requestAgentDecision = waitForDecision; state.isRunning = true');
  const day = run("runSimulationDay()");
  const agentCount = run("state.agents.length");
  assert.equal(resolvers.length, agentCount);
  resolvers[0]();
  resolvers[1]();
  await Promise.resolve();
  assert.equal(timers.size, 0);
  await run("runSimulationDay()");
  run("runWorld(); runWorld()");
  assert.equal(resolvers.length, agentCount);
  assert.equal(run("state.day"), 1);
  resolvers.slice(2, agentCount).forEach((resolve) => resolve());
  await day;
  assert.equal(timers.size, 1);
  const next = [...timers.values()][0];
  assert.equal(next.delay, 3500);
  const nextDay = next.callback();
  assert.equal(run("state.day"), 2);
  resolvers.slice(agentCount).forEach((resolve) => resolve());
  run("state.isRunning = false");
  await nextDay;
});

test("manual mode waits for an explicit next-day action", async () => {
  const { run, context, timers } = sandbox();
  const resolvers = [];
  context.waitForDecision = () => new Promise((resolve) => resolvers.push(resolve));
  run('requestAgentDecision = waitForDecision; state.simulationMode = "manual"; state.isRunning = true');
  const day = run("runSimulationDay()");
  resolvers.forEach((resolve) => resolve());
  await day;
  assert.equal(run("state.nextDayReady"), true);
  assert.equal(timers.size, 0);
  const nextDay = run("advanceManualDay()");
  assert.equal(run("state.day"), 2);
  resolvers.slice(run("state.agents.length")).forEach((resolve) => resolve());
  run("state.isRunning = false");
  await nextDay;
});

test("failed model requests pause the world instead of executing fallback actions", async () => {
  const { run, context, timers } = sandbox();
  const requests = [];
  context.waitForDecision = () => new Promise((resolve, reject) => requests.push({ resolve, reject }));
  run('requestAgentDecision = waitForDecision; state.isRunning = true');
  const day = run("runSimulationDay()");
  requests[0].reject(new Error("test model failure"));
  requests[1].resolve();
  await Promise.resolve();
  assert.equal(timers.size, 0);
  requests.slice(2).forEach(({ resolve }) => resolve());
  await day;
  assert.equal(timers.size, 0);
  assert.equal(run("state.isRunning"), false);
  assert.equal(run("state.pendingModelFailure.phase"), "第1日行动");
  assert.equal(run("Boolean(state.pendingRound && state.pendingRound.baseSnapshot)"), true);
});

test("failed model requests show an unavailable-model label after fallback action", async () => {
  const { run, context } = sandbox();
  context.callDecisionModel = async () => { throw new Error("invalid model"); };
  run("lin = state.agents[0]");
  let failure;
  try {
    await run("requestAgentDecision(lin, { deferExecution: true })");
  } catch (error) {
    failure = error;
  }
  assert.match(failure.message, /invalid model/);
  assert.equal(run("lin.thought"), "未连接模型");
  assert.equal(run("lin.thoughtSource"), "已知记忆回退");
  context.failedFallback = failure.fallbackDecision;
  run("executeDecision(lin, failedFallback, { prepared: true })");
  assert.equal(run("lin.thought"), "未连接模型");
});

test("multiple configured models are randomly balanced across living agents", () => {
  const { run } = sandbox();
  run(`
    state.model = { provider: "OpenAI 兼容接口", model: "primary", endpoint: "https://primary.test/v1", apiKey: "key-a" };
    state.modelPool = [
      { provider: "OpenAI 兼容接口", model: "backup", endpoint: "https://backup.test/v1", apiKey: "key-b" },
    ];
    const configs = prepareModelAssignments(state.agents);
  `);
  assert.equal(run("configs.length"), 2);
  assert.equal(run("Object.keys(state.modelAssignments).length"), run("state.agents.length"));
  assert.equal(run("new Set(Object.values(state.modelAssignments)).size"), 2);
  assert.ok(run("Object.values(state.modelAssignments).filter((id) => id.includes('primary')).length") >= 2);
  assert.ok(run("Object.values(state.modelAssignments).filter((id) => id.includes('backup')).length") >= 2);
});

test("a failed assigned model immediately falls back to another configured model", async () => {
  const { run, context } = sandbox();
  const calls = [];
  context.modelRequest = async (messages, maxTokens, config) => {
    calls.push(config.model);
    if (config.model === "primary") throw new Error("primary unavailable");
    return { content: JSON.stringify({ thought: "备用模型已响应。", dialogue: false, action: "observe" }), debug: {} };
  };
  run(`
    const lin = state.agents[0];
    state.model = { provider: "OpenAI 兼容接口", model: "primary", endpoint: "https://primary.test/v1", apiKey: "key-a" };
    state.modelPool = [{ provider: "OpenAI 兼容接口", model: "backup", endpoint: "https://backup.test/v1", apiKey: "key-b" }];
    prepareModelAssignments([lin]);
    callModel = modelRequest;
  `);
  await run("callDecisionModel(state.agents[0])");
  assert.deepEqual(calls, ["primary", "backup"]);
});

test("connection testing checks the primary and every configured backup model", async () => {
  const { run, context } = sandbox();
  const calls = [];
  context.connectionModel = async (messages, maxTokens, config) => {
    calls.push(config.model);
    if (config.model === "backup-b") throw new Error("backup unavailable");
    return { content: "连接成功", debug: {} };
  };
  run(`
    state.model = { provider: "OpenAI 兼容接口", model: "primary", endpoint: "https://primary.test/v1", apiKey: "key-a" };
    state.modelPool = [
      { provider: "OpenAI 兼容接口", model: "backup-a", endpoint: "https://backup-a.test/v1", apiKey: "key-b" },
      { provider: "OpenAI 兼容接口", model: "backup-b", endpoint: "https://backup-b.test/v1", apiKey: "key-c" },
    ];
    callModel = connectionModel;
  `);
  await run("testConnection()");
  assert.deepEqual(calls.sort(), ["backup-a", "backup-b", "primary"]);
  assert.match(run("document.querySelector('#connectionHint').textContent"), /primary成功/);
  assert.match(run("document.querySelector('#connectionHint').textContent"), /backup-b失败/);
});

test("an old world cannot unlock or schedule the new world's day", async () => {
  const { run, context, timers } = sandbox();
  const resolvers = [];
  context.waitForDecision = () => new Promise((resolve) => resolvers.push(resolve));
  run('requestAgentDecision = waitForDecision; state.isRunning = true');
  const oldDay = run("runSimulationDay()");
  run("state.worldRevision += 1; state.dayInProgress = false");
  const newDay = run("runSimulationDay()");
  const agentCount = run("state.agents.length");
  resolvers.slice(0, agentCount).forEach((resolve) => resolve());
  await oldDay;
  assert.equal(run("state.dayInProgress"), true);
  assert.equal(timers.size, 0);
  run("state.isRunning = false");
  resolvers.slice(agentCount).forEach((resolve) => resolve());
  await newDay;
  assert.equal(run("state.dayInProgress"), false);
  assert.equal(timers.size, 0);
});

test("stone and wood unlock stone age and stone tools add concrete gathering and attack bonuses", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0];
    lin.inventory = { coal: 0, food: 0, wood: 0, stone: 0, fire: 0 };
    addItem(lin, "stone", 1);
    addItem(lin, "wood", 1);
    resolveTile(lin, "craft_stone_tool");
  `);
  assert.equal(run("lin.knownFacts.includes(STONE_AGE_FACT)"), true);
  assert.equal(run("lin.stoneTool"), true);
  assert.equal(run("lin.inventory.stone"), 0);
  assert.equal(run("lin.inventory.wood"), 0);
  assert.equal(run("attackDamageFor(lin, 20)"), 40);
  run(`
    state.map[lin.y][lin.x] = "forest";
    lin.inventory = { coal: 0, food: 0, wood: 0, stone: 0, fire: 0 };
    resolveTile(lin, "chop");
  `);
  assert.equal(run("lin.inventory.wood"), run("STONE_TOOL_YIELD"));
});

test("fire beast drops scale with maximum health inside the documented range", () => {
  const { run } = sandbox();
  run(`
    const beast = { maxHealth: 100, health: 100 };
    Math.random = () => 0;
    const minimum = fireBeastDropFor(beast, 1);
    Math.random = () => 0.999999;
    const maximum = fireBeastDropFor(beast, 1);
  `);
  assert.equal(run("minimum"), 8);
  assert.equal(run("maximum"), 11);
  assert.equal(run("beastDropFor(1, false)"), 7);
  assert.equal(run("beastDropFor(10, true)"), 15);
  assert.equal(run("CARRY_CAPACITY"), 10);
});

test("left knowledge panel lists concrete fire and stone-age facts as unknown information", () => {
  const { run } = sandbox();
  run("renderKnowledgePanel()");
  const html = run("document.querySelector('#unknownKnowledgeList').innerHTML");
  assert.match(html, /最高生命值100、1人参与时为8至11份肉/);
  assert.match(html, /石头和木材可以进入石器时代/);
  assert.match(html, /制造石制工具需要石料1份和木材1份/);
  assert.match(html, /石制工具每次开采煤矿获得2份煤炭/);
});

test("stone-age knowledge is not leaked to an agent carrying stone alone", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0];
    lin.inventory = { coal: 0, food: 0, wood: 0, stone: 0, fire: 0 };
    addItem(lin, "stone", 1);
    const stoneOnlyMessages = buildAgentMessages(lin);
    addItem(lin, "wood", 1);
    const stoneAndWoodMessages = buildAgentMessages(lin);
  `);
  assert.doesNotMatch(run("stoneOnlyMessages[0].content"), /石器时代|craft_stone_tool|石制工具/);
  assert.doesNotMatch(run("stoneOnlyMessages[1].content"), /石器时代|craft_stone_tool|石制工具/);
  assert.match(run("stoneAndWoodMessages[0].content"), /石器时代|craft_stone_tool|石制工具/);
  assert.equal(run("lin.knownFacts.includes(STONE_AGE_FACT)"), true);
});

test("chop is an available action and yields wood only on a forest tile", () => {
  const { run } = sandbox();
  run(`
    const lin = state.agents[0];
    state.map[lin.y][lin.x] = "forest";
    lin.inventory = { coal: 0, food: 0, wood: 0, stone: 0, fire: 0 };
    const messages = buildAgentMessages(lin);
    const parsed = parseDecision(JSON.stringify({ actions: [{ action: "chop" }] }));
    executeDecision(lin, parsed);
  `);
  assert.match(run("messages[0].content"), /chop/);
  assert.deepEqual(JSON.parse(run("JSON.stringify(parsed.actions)")), [{ action: "chop" }]);
  assert.equal(run("lin.inventory.wood"), 1);
  assert.equal(run("lin.knownFacts.includes('森林可以砍伐获得木材')"), true);
});

test("fire attack action cannot bypass the undiscovered fire-combat fact", () => {
  const { run } = sandbox();
  run(`
    const attacker = state.agents[0]; const target = state.agents[1];
    attacker.x = 5; attacker.y = 5; target.x = 6; target.y = 5;
    attacker.inventory.fire = 1;
    const healthBefore = target.health;
    resolveAgentCombat(attacker, { action: "burn", target: target.id });
  `);
  assert.equal(run("target.health"), run("healthBefore"));
  assert.equal(run("attacker.inventory.fire"), 1);
  assert.equal(run("state.agents[0].status"), "尚未确认火焰攻击规则");
});

test("a new agent's model request does not contain any undiscovered catalog fact", () => {
  const { run } = sandbox();
  run("const messages = buildAgentMessages(state.agents[0]); const messageText = messages.map((message) => message.content).join('\\n'); const leakedFacts = DISCOVERABLE_FACTS.filter((fact) => !state.agents[0].knownFacts.includes(fact) && messageText.includes(fact));");
  assert.deepEqual(JSON.parse(run("JSON.stringify(leakedFacts)")), []);
});

function placeSocialPair(run) {
  run(`
    lin = state.agents.find((agent) => agent.id === "lin");
    yao = state.agents.find((agent) => agent.id === "yao");
    state.beasts = [];
    lin.x = 5; lin.y = 5; yao.x = 6; yao.y = 5;
    lin.inventory = { coal: 0, food: 0, wood: 0, stone: 0, fire: 0 };
    yao.inventory = { coal: 0, food: 0, wood: 0, stone: 0, fire: 0 };
  `);
}

test("killing another agent transfers its backpack to the killer and is counted", () => {
  const { run } = sandbox();
  placeSocialPair(run);
  run(`
    yao.health = 20; yao.inventory.food = 3; yao.inventory.wood = 1;
    resolveAgentCombat(lin, { action: "attack", target: "yao" });
  `);
  assert.equal(run("yao.alive"), false);
  assert.equal(run("lin.inventory.food"), 3);
  assert.equal(run("lin.inventory.wood"), 1);
  assert.equal(run("state.droppedItems['6,5']"), undefined);
  assert.equal(run("state.socialStatsToday.kills"), 1);
  assert.equal(run("state.socialStatsToday.attacksExecuted"), 1);
  assert.match(run("lin.memory.at(-1)"), /杀死了曜，夺走了食物3份/);
});

test("attacking a resting or exhausted agent is an ambush with doubled base damage", () => {
  const { run } = sandbox();
  placeSocialPair(run);
  run(`yao.lastAction = "rest"; resolveAgentCombat(lin, { action: "attack", target: "yao" });`);
  assert.equal(run("yao.health"), 60);
  assert.equal(run("state.socialStatsToday.ambushes"), 1);
  assert.ok(run("yao.relations.lin.resentment") >= 30);
  assert.ok(run("yao.relations.lin.trust") <= 20);
});

test("undetected theft leaves the victim with only an anonymous loss", () => {
  const { run } = sandbox();
  placeSocialPair(run);
  run(`
    yao.inventory.food = 2;
    const rolls = [0.1, 0.9];
    Math.random = () => rolls.shift();
    resolveStealAction(lin, { action: "steal", target: "yao", items: { food: 1 } });
  `);
  assert.equal(run("lin.inventory.food"), 1);
  assert.equal(run("yao.inventory.food"), 1);
  assert.match(run("yao.memory.at(-1)"), /少了食物1份，不知道是谁拿走的；当时身边有林/);
  assert.equal(run("yao.relations.lin"), undefined);
  assert.equal(run("state.socialStatsToday.stealSuccess"), 1);
  assert.equal(run("state.socialStatsToday.stealDetected"), 0);
});

test("detected theft damages the victim's trust in the thief", () => {
  const { run } = sandbox();
  placeSocialPair(run);
  run(`
    yao.inventory.food = 2;
    Math.random = () => 0.1;
    resolveStealAction(lin, { action: "steal", target: "yao", items: { food: 1 } });
  `);
  assert.match(run("yao.memory.at(-1)"), /发现林偷走了我的食物1份/);
  assert.equal(run("yao.relations.lin.trust"), 25);
  assert.equal(run("yao.relations.lin.resentment"), 25);
});

test("promises are kept by gifts and broken promises are remembered", () => {
  const { run } = sandbox();
  placeSocialPair(run);
  run(`
    state.day = 3;
    lin.inventory.food = 2;
    kept = registerPromise(lin, yao, { items: { food: 1 }, dueDay: 4 });
    broken = registerPromise(lin, yao, { items: { food: 1 }, dueDay: 99 });
    resolveSocialAction(lin, { action: "give", target: "yao", items: { food: 1 } });
  `);
  assert.equal(run("kept.status"), "kept");
  assert.equal(run("broken.dueDay"), 3 + 5);
  assert.equal(run("broken.status"), "open");
  run("state.day = 8; checkPromiseDeadlines();");
  assert.equal(run("broken.status"), "broken");
  assert.equal(run("state.socialStatsTotal.promisesKept"), 1);
  assert.equal(run("state.socialStatsTotal.promisesBroken"), 1);
  assert.match(run("yao.memory.at(-1)"), /林没有兑现承诺/);
  assert.match(run("JSON.stringify(promisesForContext(yao))"), /近期违约/);
});

test("threats are delivered publicly and raise the recipient's fear", () => {
  const { run } = sandbox();
  placeSocialPair(run);
  run(`
    parsed = parseDecision(JSON.stringify({ dialogue: true, privateIntent: "它不给我就动手", dialogueMessage: { direction: "E", content: "把吃的交出来" }, tradeProposal: { offer: {}, request: { food: 1 }, threat: "不给就动手" } }));
    deliverMessage(lin, [yao], parsed.dialogueMessage, { tradeProposal: parsed.tradeProposal });
  `);
  assert.equal(run("parsed.privateIntent"), "它不给我就动手");
  assert.match(run("yao.memory.at(-1)"), /并威胁：“不给就动手”/);
  assert.doesNotMatch(run("JSON.stringify(yao.inbox)"), /它不给我就动手/);
  assert.equal(run("yao.relations.lin.fear"), 15);
  assert.equal(run("state.socialStatsToday.threats"), 1);
});

test("private dialogue intent stays with the speaker", async () => {
  const { run } = sandbox();
  placeSocialPair(run);
  run(`
    requestDialogueDecision = async () => ({ dialogue: false, dialogueStatus: "end", dialogueMessage: null, privateIntent: "先稳住它" });
    dialogueDone = runDialoguePair(lin, yao, { dialogue: true, privateIntent: "我其实想偷它的食物", dialogueMessage: { direction: "E", content: "我们合作吧" } });
  `);
  await run("dialogueDone");
  assert.match(run("lin.memory.join('|')"), /真实打算（只有我知道）：我其实想偷它的食物/);
  assert.match(run("yao.memory.join('|')"), /真实打算（只有我知道）：先稳住它/);
  assert.doesNotMatch(run("yao.memory.join('|')"), /我其实想偷它的食物/);
  assert.equal(run("state.socialStatsToday.dialogues"), 1);
});

test("decision prompt carries persona ambition, relations, promises and the steal action", () => {
  const { run } = sandbox();
  placeSocialPair(run);
  run(`
    adjustRelation(lin, yao, { trust: -30, resentment: 50 }, "抢走了我的果子");
    messages = buildAgentMessages(lin);
    input = JSON.parse(messages[1].content);
  `);
  assert.match(run("input.你的身份.私有野心"), /囤积/);
  assert.equal(run("input.我对其他原灵的印象[0].名字"), "曜");
  assert.match(run("input.我对其他原灵的印象[0].印象"), /不信任.*怀恨在心/);
  assert.ok(run("Array.isArray(input.承诺.我做出的承诺)"));
  assert.match(run("messages[0].content"), /steal/);
  assert.match(run("messages[0].content"), /夺走死者背包/);
});

test("planned attacks are counted separately from executed attacks", () => {
  const { run } = sandbox();
  placeSocialPair(run);
  run(`recordPlannedSocialActions([{ agent: lin, decision: { actions: [{ action: "attack", target: "yao" }, { action: "attack", target: "yao" }] } }, { agent: yao, decision: { dialogue: true, actions: [{ action: "attack" }] } }]);`);
  assert.equal(run("state.socialStatsToday.attacksPlanned"), 2);
  assert.equal(run("state.socialStatsToday.attacksExecuted"), 0);
});

test("resting restores stamina only when the agent has eaten and drunk", () => {
  const { run } = sandbox();
  run(`
    lin = state.agents[0];
    lin.stamina = 10; lin.hunger = 80; lin.hydration = 70;
    resolveTile(lin, "rest");
    wellFed = { stamina: lin.stamina, hunger: lin.hunger, hydration: lin.hydration };
    lin.stamina = 10; lin.hunger = 40; lin.hydration = 70;
    resolveTile(lin, "rest");
    fedStamina = lin.stamina;
    lin.stamina = 10; lin.hunger = 25; lin.hydration = 70;
    resolveTile(lin, "rest");
    hungryStamina = lin.stamina;
  `);
  assert.deepEqual(JSON.parse(run("JSON.stringify(wellFed)")), { stamina: 25, hunger: 78, hydration: 67 });
  assert.equal(run("fedStamina"), 18);
  assert.equal(run("hungryStamina"), 10);
  assert.equal(run("ACTION_STAMINA_COST.rest"), 0);
});

test("daily recovery and health regeneration follow the lower of hunger and hydration", () => {
  const { run } = sandbox();
  run(`
    lin = state.agents[0];
    lin.stamina = 10; lin.health = 50; lin.hunger = 90; lin.hydration = 90;
    applyNeeds(lin);
    wellFed = { stamina: lin.stamina, health: lin.health };
    lin.stamina = 10; lin.health = 50; lin.hunger = 90; lin.hydration = 50;
    applyNeeds(lin);
    fed = { stamina: lin.stamina, health: lin.health };
    lin.stamina = 10; lin.health = 50; lin.hunger = 90; lin.hydration = 35;
    applyNeeds(lin);
    thirsty = { stamina: lin.stamina, health: lin.health };
  `);
  assert.deepEqual(JSON.parse(run("JSON.stringify(wellFed)")), { stamina: 30, health: 55 });
  assert.deepEqual(JSON.parse(run("JSON.stringify(fed)")), { stamina: 20, health: 50 });
  // 35 - 11 = 24 water: no recovery and the existing dehydration damage applies.
  assert.deepEqual(JSON.parse(run("JSON.stringify(thirsty)")), { stamina: 10, health: 40 });
});

test("eating and drinking restore stamina while thirst and hunger weaken the agent", () => {
  const { run } = sandbox();
  run(`
    lin = state.agents[0];
    lin.stamina = 50; lin.hunger = 50; lin.inventory.food = 1;
    resolveTile(lin, "eat");
    afterEat = lin.stamina;
    state.map[lin.y][lin.x] = "water";
    resolveTile(lin, "drink");
    afterDrink = lin.stamina;
    lin.stamina = 50; lin.hydration = 20; lin.actionsUsed = 0;
    spendAction(lin, "move");
    thirstyMove = lin.stamina;
    lin.hunger = 20;
    hungryDamage = attackDamageFor(lin, 20);
    lin.hunger = 80;
    normalDamage = attackDamageFor(lin, 20);
  `);
  assert.equal(run("afterEat"), 55);
  assert.equal(run("afterDrink"), 60);
  assert.equal(run("thirstyMove"), 38);
  assert.equal(run("hungryDamage"), 10);
  assert.equal(run("normalDamage"), 20);
  assert.match(run("buildAgentMessages(lin)[0].content"), /rest不消耗体力/);
});

test("resetting an unchanged world reuses its archive while an evolved world gets a new one", async () => {
  const { run } = sandbox();
  run(`
    document.querySelectorAll = () => [];
    fetch = async () => ({ ok: true, json: async () => ({ ok: true }) });
    updateModelInputs = () => {};
    renderDebugPanel = () => {};
    renderEventTimeline = () => {};
    updatePlacementUi = () => {};
    updateRunWorldButton = () => {};
    updateSimulationModeUi = () => {};
    updateWorldIdentity = () => {};
    setConnectionUi = () => {};
    state.day = 0; state.archiveTurns = [];
    freshId = state.archiveId;
  `);
  await run("resetWorld()");
  assert.equal(run("state.archiveId"), run("freshId"));
  run("state.day = 2; state.archiveTurns = [{ day: 1 }, { day: 2 }];");
  await run("resetWorld()");
  assert.notEqual(run("state.archiveId"), run("freshId"));
  assert.equal(run("state.day"), 0);
});
