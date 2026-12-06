const MAP_COLS = 26;
const MAP_ROWS = 16;
const DAY_SETTLE_MS = 3500;
const MAX_ACTIONS_PER_DAY = 3;
const MAX_DIALOGUE_CALLS_PER_DAY = 24;
const MODEL_PREFERENCES_STORAGE_KEY = "yuan-chu-jing-model-preferences-v1";
const MEMORY_RECENCY_DECAY_PER_HOUR = 0.995;
const MEMORY_REFLECTION_IMPORTANCE_THRESHOLD = 40;
// Reflection is a best-effort memory aid. These limits are deliberately generous
// so a slightly verbose model response is not mistaken for a failed reflection.
const MAX_REFLECTION_CALLS_PER_DAY = 3;
const MAX_IMPORTANCE_REVIEW_AGENTS_PER_DAY = 3;
const MAX_IMPORTANCE_REVIEW_MEMORIES_PER_AGENT = 10;
const MAX_RETRIEVED_MEMORIES = 12;
const MEMORY_SEMANTIC_OVERFETCH = 10;
const MEMORY_AUXILIARY_CANDIDATE_MULTIPLIER = 2;
const MAX_EMBEDDING_BATCH_SIZE = 64;
const MAX_REFLECTION_SOURCE_MEMORIES = 200;
const MAX_REFLECTION_INSIGHT_LENGTH = 1000;
const MAX_TOPIC_MEMORIES = 8;
const MAX_TOPIC_MEMORIES_IN_CONTEXT = 3;
const MODEL_RETRY_ATTEMPTS = 2;
const MAX_MOVES_PER_DAY = MAX_ACTIONS_PER_DAY;
const ACTION_STAMINA_COST = { observe: 2, move: 8, eat: 4, drink: 4, forage: 6, chop: 12, mine: 12, pickup: 4, craft_fire: 5, craft_stone_tool: 7, hunt: 8, fight_fire: 15, attack: 15, burn: 15, fight: 15, pursue: 15, flee: 4, escape: 4, give: 4, steal: 6, trade: 4, accept_trade: 4, reject_trade: 4, follow: 4, unfollow: 2, rest: 0, explore: 4 };
const directions = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0], stay: [0, 0] };
const terrainLabels = { plains: "平原", water: "水域", forest: "森林", mountain: "山地", desert: "荒漠", shrub: "灌木", coal: "煤炭" };
const agentColors = ["", "coral", "gold", "sage", "violet"];
const legacyAgentColors = { lin: "", yao: "coral", he: "gold", lan: "sage", chuan: "violet" };
const CARRY_CAPACITY = 10;
const SURVIVAL_URGENT_LEVEL = 30;
const SURVIVAL_CRITICAL_LEVEL = 15;
// Recovery depends on the lower of hunger and hydration, so resting only pays
// off for agents that keep eating and drinking.
const WELL_FED_LEVEL = 60;
const REST_STAMINA_GAIN_WELL_FED = 15;
const REST_STAMINA_GAIN_FED = 8;
const REST_HUNGER_COST = 2;
const REST_HYDRATION_COST = 3;
const DAILY_STAMINA_GAIN_WELL_FED = 20;
const DAILY_STAMINA_GAIN_FED = 10;
const DAILY_HEALTH_REGEN = 5;
const NOURISHMENT_STAMINA_GAIN = 5;
const THIRSTY_MOVE_STAMINA_COST = 12;
const STAMINA_RULES_FACT = "体力恢复取决于饱食度和水分中较低的一项：rest不消耗体力，但每次会消耗2点饱食度和3点水分；较低一项≥60时每次休息恢复15点体力，30至59时恢复8点，低于30时休息无法恢复体力。每天结算先消耗8点饱食度和11点水分（荒漠30点），再按较低一项恢复：≥60时体力+20、生命+5，30至59时体力+10，低于30时不恢复。进食或饮水各立即恢复5点体力。水分低于30时每移动一格消耗12点体力；饱食度低于30时所有攻击的基础伤害减半；是否吃喝由自己决定";
const FIRE_RECIPE_FACT = "煤炭和木材可以生火";
const DIALOGUE_ZERO_COST_FACT = "与相邻原灵发起对话是零成本行为：不消耗每日行动次数、体力、饱食度或水分；对话结束后参与对话的原灵会在同一天重新规划普通行动，仍可继续使用当天的3次普通行动额度；若对方不回应，邀请者也会重新规划普通行动";
const BEAST_COOPERATION_TACTIC_FACT = "遭遇同格野兽时，若有相邻原灵，双方可以在同一轮合作：野兽格上的原灵选择hunt或fight_fire，邻格原灵先移动到野兽格再选择hunt或fight_fire；若选择dialogue=true，则本轮不会执行普通行动，合作是否发生由各自选择决定";
const FIRE_DROP_FORMULA_FACT = "火焰击杀野兽的肉量：以野兽最高生命值×0.08加参与人数×1.5为基准，在其80%至120%之间随机取整，最多15份；例如最高生命值100、1人参与时为8至11份肉";
const STONE_AGE_FACT = "石头和木材可以进入石器时代";
const STONE_TOOL_FACT = "进入石器时代后可以制造石制工具";
const STONE_TOOL_RECIPE_FACT = "制造石制工具需要石料1份和木材1份";
const STONE_TOOL_BENEFIT_FACT = "石制工具每次开采煤矿获得2份煤炭、砍伐获得2份木材，并使所有攻击伤害提高20点";
const STONE_TECH_FACTS = [STONE_AGE_FACT, STONE_TOOL_FACT, STONE_TOOL_RECIPE_FACT, STONE_TOOL_BENEFIT_FACT];
const BEAST_HEALTH_MIN = 60;
const BEAST_HEALTH_MAX = 120;
const BEAST_ATTACK_MIN = 40;
const BEAST_ATTACK_MAX = 80;
const LEGACY_BEAST_HEALTH = 100;
const BEAST_UNARMED_DAMAGE = 20;
const BEAST_FIRE_DAMAGE = 100;
const BEAST_BASE_DROP = 5;
const BEAST_DROP_PER_HUNTER = 2;
const FIRE_BEAST_BASE_DROP = 10;
const FIRE_BEAST_DROP_PER_HUNTER = 2;
const MAX_BEAST_MEAT_DROP = 15;
const FIRE_DROP_HEALTH_FACTOR = 0.08;
const FIRE_DROP_RANGE = 0.2;
const STONE_TOOL_YIELD = 2;
const STONE_TOOL_ATTACK_BONUS = 20;
const BEAST_DAMAGE_BASE = 60;
const BEAST_DAMAGE_PER_HUNTER = 20;
const POISON_DAMAGE_MIN = 10;
const POISON_DAMAGE_MAX = 20;
const SHRUB_REGROW_DAYS = 5;
const FOOTPRINT_LIFETIME_DAYS = 5;
const MOVE_DIRECTION_LABELS = { N: "北", E: "东", S: "南", W: "西" };
const ACTION_LABELS = { eat: "进食", drink: "饮水", forage: "采摘", chop: "砍伐", mine: "采矿", pickup: "拾取", craft_fire: "制作火种", craft_stone_tool: "制造石制工具", hunt: "狩猎", fight_fire: "用火搏斗", attack: "攻击", burn: "用火攻击", fight: "搏斗", pursue: "追击", flee: "逃跑", escape: "逃离", give: "赠送", steal: "偷窃", accept_trade: "接受交易", reject_trade: "拒绝交易", follow: "跟随", unfollow: "结束跟随", rest: "休息", explore: "探索", observe: "观察", trade: "执行交易" };
const SHRUB_STAGE_LABELS = { ripe: "成熟", picked: "采摘后", growing: "生长中" };
const ITEM_LABELS = { food: "食物", coal: "煤炭", wood: "木材", stone: "石料" };
const SOCIAL_ACTIONS = ["give", "steal", "accept_trade", "reject_trade", "attack", "burn", "fight", "flee", "pursue"];
const AMBUSH_DAMAGE_MULTIPLIER = 2;
const AMBUSH_STAMINA_THRESHOLD = 30;
const STEAL_SUCCESS_CHANCE = 0.6;
const STEAL_REST_BONUS = 0.2;
const STEAL_DETECTION_CHANCE = 0.5;
const STEAL_FAILED_DETECTION_CHANCE = 0.8;
const MAX_PROMISE_DAYS = 5;
const MAX_RELATION_HISTORY = 5;
const RELATION_DEFAULTS = { trust: 50, resentment: 0, fear: 0 };
const SOCIAL_STAT_LABELS = {
  attacksPlanned: "计划攻击",
  attacksExecuted: "实际攻击",
  ambushes: "偷袭",
  kills: "杀死原灵",
  stealAttempts: "尝试偷窃",
  stealSuccess: "偷窃成功",
  stealDetected: "偷窃被发现",
  dialogues: "对话",
  tradeProposals: "交易提议",
  tradesCompleted: "交易完成",
  deceptions: "交易欺骗",
  gifts: "赠送",
  threats: "威胁",
  promisesMade: "承诺",
  promisesKept: "履约",
  promisesBroken: "违约",
};
const KILL_LOOT_FACT = "杀死其他原灵的一方会直接夺走死者背包里的物品（装不下的部分掉在原地）；死于野兽、饥饿或脱水时物品全部掉落在原地";
const AMBUSH_FACT = "偷袭：主动攻击一个正在休息或体力低于30的原灵时，第一击的空手基础伤害翻倍";
const STEAL_FACT = "steal可以尝试从相邻原灵背包偷走1份物品（items里写想偷的种类，留空则随机）；成功率约60%，对方休息时更高；无论成功与否都可能被对方察觉，没被察觉时对方只会发现东西少了";
const THREAT_PROMISE_FACT = "对话中可以提出带威胁的索取（tradeProposal.threat），也可以做出物品承诺（promise）；系统会记录承诺是否在期限内用give兑现，违约会被对方记住";
const FOLLOW_ACTIONS = ["follow", "unfollow"];
const VALID_ACTIONS = new Set(["explore", "drink", "eat", "forage", "chop", "hunt", "mine", "pickup", "craft_fire", "craft_stone_tool", "fight_fire", "follow", "unfollow", ...SOCIAL_ACTIONS, "rest", "observe"]);
const MEMORY_THEME_LABELS = {
  survival: "生存",
  resource: "资源",
  social: "社交",
  conflict: "冲突",
  technology: "技术",
  geography: "地理",
  organization: "组织",
  other: "其他",
};
const DEFAULT_MODEL_CONFIG = {
  provider: "OpenAI 兼容接口",
  model: "deepseek-v4.1-flash",
  embeddingModel: "",
  endpoint: "https://maas.qianwenaiapi.com/compatible-mode/v1",
  apiKey: "",
  connected: false,
};
const BASE_KNOWN_FACTS = [
  "生命值是最重要、最恐惧、必须优先避免失去的东西；生命值低于1就会死亡，死亡是原灵最想避免的结果",
  "生命值低于30时战斗风险极高，但这只是风险信息，不是禁止攻击；是否主动袭击、报复或冒险由自己权衡",
  "需要喝水和进食才能生存",
  "饱食度或水分降到30以下时生存受到威胁，可以寻找资源，也可以向相邻原灵求助、交换或冒险争夺",
  "饱食度或水分降到15以下会大量损失生命值，归零时可能迅速死亡",
  "水分从100开始，越低越危险；沙漠会让水分快速下降",
  "野兽会在整张地图上随机移动，任何地形都可能遇到野兽；危险与食物机会并存",
  "野兽的视野与原灵相同；看到上下左右一格内仍有效的原灵脚印时会沿脚印追踪，脚印消失后恢复随机行走；与原灵同格时会主动攻击",
  "看到同格或相邻野兽时必须把它视为当前重大危机：野兽可能下一轮进入同格并主动攻击；看到仍有效的原灵脚印时，也要考虑脚印可能吸引野兽追踪",
  BEAST_COOPERATION_TACTIC_FACT,
  "不能携带水，只能在水源处饮用",
  KILL_LOOT_FACT,
  AMBUSH_FACT,
  STEAL_FACT,
  THREAT_PROMISE_FACT,
  "交流只能发生在彼此相挨时",
  DIALOGUE_ZERO_COST_FACT,
  "相邻或同格的原灵可以自愿选择跟随另一方；链内每有1名跟随者，成员体力、饱食度和水分消耗减少10%（最多减少50%），生命上限提高10%，所有攻击伤害提高20点；跟随者同步行动，跟随关系可以结束，跟随不是攻击前置条件",
  "空手攻击伤害为20，战斗可以在次日逃走",
  "先手攻击会先造成一次20点伤害，但不知道对方的生命值和背包；战斗可能失败、受伤或消耗体力",
  "每天最多有3次行动：移动1格、进食、饮水、采集、砍伐、采矿、拾取、制作、战斗、赠送、接受或拒绝交易各消耗1次；dialogue:true发送对话邀请和后续对话不占行动次数，普通行动不能直接发言；观察也不占行动次数但消耗2点体力。每次行动会消耗体力，移动每格8点，砍伐或采矿12点，搏斗攻击15点，其他行动3至8点；野兽每轮还会让在场原灵各消耗20点体力",
  "每只野兽的生命值和攻击力各不相同，接近时可以观察其具体数值",
  "每名赤手参与者每轮对野兽造成20点伤害；跟随关系会提高各种攻击方式的伤害",
  "与野兽搏斗的原灵数量为n时，野兽对每名在场原灵造成max(0, 野兽攻击力-20×n)点伤害；多人合作会分摊或抵消攻击",
  "合作讨伐的触发条件：愿意合作的原灵必须在同一轮与野兽处于同一格，并各自选择hunt或fight_fire；只有实际选择攻击的原灵才计入合作人数。相邻、交流或同在森林中不会自动算作合作，是否参与完全由自己决定",
  "赤手击杀野兽的肉量为5+2×击杀时参与搏斗人数，最多掉落15份；掉落物不会自动平均分配",
  "野兽死亡后，脚下会显示剩余食物数量；同一轮多个原灵同时选择拾取时，系统任选其中一名作为本轮分配者，其他原灵会知道由谁先拾取以及原地还剩多少；是否继续分配由原灵自己决定",
  "逃跑会结束自己的近身搏斗关系，但对手可以根据你的位置追击",
  "只有与战斗地点同格或上下左右相邻的原灵才能目击战斗",
  STAMINA_RULES_FACT,
  "灌木有成熟、采摘后、生长中三种状态；只有成熟灌木能采到野果，采摘后第5天会恢复成熟，采摘后和生长中的灌木都摘不到野果",
];
const DISCOVERABLE_FACTS = [
  "水源位置需要探索确认",
  "灌木可以采集野果，野果可能有毒",
  "森林可以砍伐获得木材",
  "山地可以采集石料",
  "煤炭和木材可以生火",
  "火可以轻松战胜野兽，并获得更多食物",
  "火可以攻击其他原灵",
  FIRE_DROP_FORMULA_FACT,
  STONE_AGE_FACT,
  STONE_TOOL_FACT,
  STONE_TOOL_RECIPE_FACT,
  STONE_TOOL_BENEFIT_FACT,
];

function knowledgeCatalog() {
  const learnedFacts = (state.agents || []).flatMap((agent) => agent.knownFacts || [])
    .filter((fact) => fact && !BASE_KNOWN_FACTS.includes(fact));
  return [...new Set([...DISCOVERABLE_FACTS, FIRE_RECIPE_FACT, ...learnedFacts])];
}

function memoryThemesForText(text) {
  const value = String(text || "");
  const themes = [];
  if (/生命|死亡|濒死|饥饿|饱食|水分|饮水|口渴|中毒|受伤|恢复|生存|吃东西|食物/.test(value)) themes.push("survival");
  if (/采摘|采集|拾取|掉落|木材|煤炭|石料|资源|灌木|水源|交易完成|赠送|背包/.test(value)) themes.push("resource");
  if (/对话|消息|相遇|见到|交流|交易|跟随|邀请|承诺|拒绝|关系/.test(value)) themes.push("social");
  if (/攻击|战斗|搏斗|野兽|逃离|追击|伤害|击杀|被杀|背叛|欺骗/.test(value)) themes.push("conflict");
  if (/学会|发现.*方法|石器|工具|生火|制作|制造/.test(value)) themes.push("technology");
  if (/位置|坐标|地形|森林|平原|山地|荒漠|水域|探索|移动(?:至)?|道路|地图/.test(value)) themes.push("geography");
  if (/制度|规则|首领|阶级|分工|组织|共同体|联盟|群体|成员/.test(value)) themes.push("organization");
  return [...new Set(themes.length ? themes : ["other"])];
}

function memoryThemeLabel(theme) {
  return MEMORY_THEME_LABELS[theme] || MEMORY_THEME_LABELS.other;
}

function normalizeHypothesisText(value) {
  return String(value || "").replace(/^[#＃\s]+/, "").replace(/[。！!？?]+$/, "").trim().slice(0, 160);
}

function hypothesisConfidence(value) {
  if (typeof value === "number" && Number.isFinite(value)) return Math.max(0.1, Math.min(0.9, value));
  return ({ low: 0.3, medium: 0.5, high: 0.7 }[String(value || "").toLowerCase()] || 0.5);
}

function updatePersonalityProfile(agent, reflection) {
  // This is deliberately a provisional evidence ledger, not a personality
  // controller. A reflection may suggest a tendency, but the action planner
  // remains free to ignore it when the current situation points elsewhere.
  ensureAgentData(agent);
  const profile = agent.personalityProfile;
  const insight = String(reflection.insight || "").trim();
  const tendency = String(reflection.changedBelief || reflection.effectOnGoal || insight).trim();
  const candidate = normalizeHypothesisText(reflection.behaviorHypothesis || reflection.hypothesis || reflection.personalityTag);
  const themes = [...new Set([reflection.theme, ...memoryThemesForText(`${insight} ${candidate}`)].filter(Boolean))];
  const disposition = String(reflection.hypothesisDisposition || reflection.tendencyDisposition || "support").toLowerCase();
  if (candidate) {
    let hypothesis = profile.hypotheses.find((item) => item.normalized === candidate.toLowerCase());
    if (!hypothesis) {
      hypothesis = {
        id: `${agent.id}-hypothesis-${Date.now()}-${profile.hypotheses.length}`,
        statement: candidate,
        normalized: candidate.toLowerCase(),
        confidence: hypothesisConfidence(reflection.confidence),
        supportCount: 0,
        counterCount: 0,
        sourceMemoryIds: [],
        counterEvidence: [],
        themes,
        createdDay: Number(reflection.createdDay) || state.day,
        lastUpdatedDay: Number(reflection.createdDay) || state.day,
        status: "tentative",
      };
      profile.hypotheses.push(hypothesis);
    }
    const sourceIds = Array.isArray(reflection.sourceMemoryIds) ? reflection.sourceMemoryIds.filter(Boolean) : [];
    const isCounterEvidence = ["weaken", "reject", "counter", "反驳", "削弱", "否定"].some((word) => disposition.includes(word));
    const confidenceStep = isCounterEvidence ? -0.12 : 0.08 * (hypothesisConfidence(reflection.confidence) / 0.5);
    hypothesis.confidence = Math.max(0.1, Math.min(0.9, Number(hypothesis.confidence || 0.5) + confidenceStep));
    hypothesis.supportCount = Math.max(0, Number(hypothesis.supportCount) || 0) + (isCounterEvidence ? 0 : 1);
    hypothesis.counterCount = Math.max(0, Number(hypothesis.counterCount) || 0) + (isCounterEvidence ? 1 : 0);
    hypothesis.sourceMemoryIds = [...new Set([...(hypothesis.sourceMemoryIds || []), ...(!isCounterEvidence ? sourceIds : [])])].slice(-12);
    hypothesis.counterEvidence = [...new Set([...(hypothesis.counterEvidence || []), ...(isCounterEvidence ? sourceIds : [])])].slice(-12);
    hypothesis.themes = [...new Set([...(hypothesis.themes || []), ...themes])].slice(0, 6);
    hypothesis.lastUpdatedDay = Number(reflection.createdDay) || state.day;
    hypothesis.status = hypothesis.confidence <= 0.2 ? "weakened" : "tentative";
  }
  // Keep legacy fields so old archives remain readable. They are display-only
  // and are intentionally not sent to the action model as behavioral facts.
  if (tendency && !profile.tendencies.includes(tendency)) profile.tendencies.push(tendency);
  profile.tendencies = profile.tendencies.slice(-8);
  profile.hypotheses = profile.hypotheses.slice(-12);
  profile.evidence.push({ reflectionId: reflection.id, sourceMemoryIds: reflection.sourceMemoryIds || [], createdDay: reflection.createdDay, hypothesisId: candidate ? profile.hypotheses.find((item) => item.normalized === candidate.toLowerCase())?.id || null : null });
  profile.evidence = profile.evidence.slice(-12);
}

function behavioralHypothesesForContext(agent, contextText = "") {
  ensureAgentData(agent);
  const themes = new Set(memoryThemesForText(contextText));
  return (agent.personalityProfile.hypotheses || [])
    .filter((item) => item && item.statement && item.status !== "rejected")
    .map((item) => {
      const overlap = (item.themes || []).filter((theme) => themes.has(theme)).length;
      const age = Math.max(0, state.day - (Number(item.lastUpdatedDay) || 0));
      const recency = 1 / (1 + age * 0.05);
      return { ...item, relevance: overlap ? 1 + overlap * 0.25 : 0.45, recency };
    })
    .sort((left, right) => (Number(right.confidence) * right.relevance * right.recency) - (Number(left.confidence) * left.relevance * left.recency) || Number(right.lastUpdatedDay || 0) - Number(left.lastUpdatedDay || 0))
    .slice(0, 3)
    .map((item) => ({
      假设: item.statement,
      信心: Number(Number(item.confidence || 0.5).toFixed(2)),
      状态: "暂定，不是行为规则",
      支持次数: item.supportCount || 0,
      反证次数: item.counterCount || 0,
      来源记忆: item.sourceMemoryIds || [],
      反证记忆: item.counterEvidence || [],
    }));
}

const GOAL_OBJECTIVES = new Set(["explore_unknown", "collect_item", "craft_stone_tool", "craft_fire"]);
const GOAL_ITEM_KEYS = new Set(["food", "coal", "wood", "stone"]);
const MAX_ACTIVE_GOALS = 3;

function normalizeGoalProposal(agent, proposal, sourceMemoryIds = []) {
  if (!proposal || typeof proposal !== "object") return null;
  const title = String(proposal.title || proposal.goal || "").replace(/\s+/g, " ").trim().slice(0, 100);
  const objective = proposal.objective && typeof proposal.objective === "object" ? proposal.objective : {};
  const type = String(objective.type || proposal.type || "").trim();
  if (!title || !GOAL_OBJECTIVES.has(type)) return null;
  const normalizedObjective = { type };
  let target = 1;
  if (type === "collect_item") {
    const item = String(objective.item || "").trim();
    if (!GOAL_ITEM_KEYS.has(item)) return null;
    normalizedObjective.item = item;
    target = Math.max(1, Math.min(10, Math.floor(Number(objective.amount) || 1)));
  } else if (type === "explore_unknown") {
    target = Math.max(1, Math.min(20, Math.floor(Number(objective.count) || 3)));
  }
  const duplicate = (agent.goals || []).find((goal) => goal.status === "active"
    && goal.objective?.type === normalizedObjective.type
    && (goal.objective.item || "") === (normalizedObjective.item || ""));
  if (duplicate) return null;
  if ((agent.goals || []).filter((goal) => goal.status === "active").length >= MAX_ACTIVE_GOALS) return null;
  return {
    id: `${agent.id}-goal-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    objective: normalizedObjective,
    target,
    progress: 0,
    priority: Math.max(0.1, Math.min(1, Number(proposal.priority) || 0.5)),
    status: "active",
    origin: String(proposal.origin || "agent").slice(0, 30),
    sourceMemoryIds: [...new Set(sourceMemoryIds.filter(Boolean))].slice(-12),
    createdDay: state.day,
    updatedDay: state.day,
    completedDay: null,
  };
}

function addAgentGoal(agent, proposal, sourceMemoryIds = []) {
  ensureAgentData(agent);
  const goal = normalizeGoalProposal(agent, proposal, sourceMemoryIds);
  if (!goal) return null;
  agent.goals.push(goal);
  appendMemory(agent, `第${state.day}日我形成目标：${goal.title}`);
  addEvent(`${agent.name} 形成目标`, `${goal.title}（目标类型：${goal.objective.type}）`, `第 ${state.day} 日`);
  return goal;
}

function activeGoalsForContext(agent) {
  ensureAgentData(agent);
  return agent.goals.filter((goal) => goal.status === "active")
    .sort((left, right) => right.priority - left.priority || left.createdDay - right.createdDay)
    .slice(0, MAX_ACTIVE_GOALS)
    .map((goal) => ({
      id: goal.id,
      目标: goal.title,
      目标类型: goal.objective.type,
      进度: `${goal.progress}/${goal.target}`,
      优先级: Number(goal.priority.toFixed(2)),
      来源经历: goal.sourceMemoryIds,
    }));
}

function recordGoalProgress(agent, objectiveType, item = "", amount = 1) {
  ensureAgentData(agent);
  (agent.goals || []).filter((goal) => goal.status === "active"
    && goal.objective?.type === objectiveType
    && (!goal.objective.item || goal.objective.item === item)).forEach((goal) => {
    goal.progress = Math.min(goal.target, goal.progress + amount);
    goal.updatedDay = state.day;
    if (goal.progress >= goal.target) {
      goal.status = "completed";
      goal.completedDay = state.day;
      appendMemory(agent, `第${state.day}日完成目标：${goal.title}`);
      addEvent(`${agent.name} 完成目标`, goal.title, `第 ${state.day} 日`);
    }
  });
}

function makeAgent({ id, name, trait, x, y, memory = [], avatarColor = null, ambition = "", temperature = 0.7 }) {
  return {
    id, name, trait, ambition, temperature, memory: Array.isArray(memory) ? memory : [], knownFacts: [...BASE_KNOWN_FACTS], discoveredFacts: [],
    hunger: 100, hydration: 100, stamina: 100, health: 100, inventory: { coal: 0, food: 0, wood: 0, stone: 0, fire: 0 },
    x, y, alive: true, status: "观察中", deathReason: "", thought: "我刚刚来到这里，先观察眼前的地形。", thoughtSource: "出生常识", knownTerrain: {}, inbox: [], actionsUsed: 0, dayActions: [], dayActionDetails: [], plannedActions: [], dialogueMode: false,
    avatarColor,
    stoneAge: false, stoneTool: false,
    beastEncounter: null, combatWith: null, followingId: null, lastAction: "observe", curiosity: 65, observeStreak: 0,
    knownAgents: {}, visibleAgentIds: [], incomingOffers: [], lastSpeech: null, relations: {}, privateIntent: null,
    topicMemories: [], reflectionRecords: [], goals: [], personalityProfile: { tags: [], tendencies: [], hypotheses: [], evidence: [] }, lastReflectionDay: -1, reflectionCallsToday: 0, lastMemoryOrganizationDay: 0,
  };
}

function createInitialAgents() {
  return [
    makeAgent({ id: "lin", name: "林", trait: "谨慎的囤积者：习惯囤积食物，不轻易相信别人，借出去的东西一定要讨回来", ambition: "囤积至少6份食物，确保自己永远不会挨饿", temperature: 0.6, x: 6, y: 8, avatarColor: "" }),
    makeAgent({ id: "yao", name: "曜", trait: "好斗的掠夺者：相信强者生存，资源不够时宁可动手抢，也不愿低声下气求人", ambition: "让其他原灵畏惧自己，必要时用武力夺取资源", temperature: 0.95, x: 14, y: 5, avatarColor: "coral" }),
    makeAgent({ id: "he", name: "禾", trait: "精明的交易者：善于讨价还价，会夸大自己的货物，追求每笔交易都占便宜", ambition: "通过交易积累比任何原灵都多的物资", temperature: 0.85, x: 19, y: 11, avatarColor: "gold" }),
    makeAgent({ id: "lan", name: "岚", trait: "多疑的观察者：总在揣测别人的动机，记仇，对欺骗过自己的原灵会伺机报复", ambition: "查清谁在背后算计自己，并让对方付出代价", temperature: 0.75, x: 10, y: 3, avatarColor: "sage" }),
    makeAgent({ id: "chuan", name: "川", trait: "稳健的领袖：重视长期合作与互惠，但对违约者毫不留情", ambition: "建立一个由自己领导、至少3名成员跟随的群体", temperature: 0.7, x: 22, y: 8, avatarColor: "violet" }),
    makeAgent({ id: "wen", name: "文", trait: "利他的记录者：乐于分享知识和食物，相信互助才能活下去", ambition: "让尽可能多的原灵活下去", temperature: 0.6, x: 3, y: 2, avatarColor: "" }),
    makeAgent({ id: "su", name: "苏", trait: "狡诈的猎手：擅长伪装和偷袭，表面友善，暗中寻找下手机会", ambition: "取得火种或石器成为最强的猎手，必要时除掉竞争者", temperature: 0.9, x: 8, y: 13, avatarColor: "coral" }),
    makeAgent({ id: "qi", name: "祈", trait: "好奇的探索者：喜欢未知，愿意用情报换取帮助", ambition: "第一个发现所有未知知识", temperature: 0.8, x: 13, y: 10, avatarColor: "gold" }),
    makeAgent({ id: "yuan", name: "原", trait: "贪婪的拾荒者：看到别人的东西就想据为己有，认为偷窃只是一种生存技巧", ambition: "不劳而获，从别人那里拿到足够活下去的东西", temperature: 0.9, x: 18, y: 3, avatarColor: "sage" }),
    makeAgent({ id: "zhen", name: "真", trait: "冷静的守望者：中立而理性，只在对自己有利时才合作", ambition: "在别人互相争斗时保全自己，成为最后的幸存者", temperature: 0.7, x: 24, y: 13, avatarColor: "violet" }),
  ];
}

function avatarColorFor(agent) {
  if (agentColors.includes(agent.avatarColor)) return agent.avatarColor;
  if (Object.prototype.hasOwnProperty.call(legacyAgentColors, agent.id)) return legacyAgentColors[agent.id];
  const seed = String(agent.id || agent.name || "agent").split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return agentColors[seed % agentColors.length];
}

function ensureAgentData(agent) {
  // Older saves called the water reserve thirst, but already stored 100 as full.
  agent.avatarColor = avatarColorFor(agent);
  agent.hydration = Math.max(0, Math.min(100, agent.hydration ?? agent.thirst ?? 100));
  delete agent.thirst;
  agent.actionsUsed = Math.max(0, Math.min(MAX_ACTIONS_PER_DAY, Number(agent.actionsUsed) || 0));
  agent.dayActions = Array.isArray(agent.dayActions) ? agent.dayActions : [];
  agent.dayActionDetails = Array.isArray(agent.dayActionDetails) ? agent.dayActionDetails : [];
  agent.plannedActions = Array.isArray(agent.plannedActions) ? agent.plannedActions : [];
  agent.dialogueMode = Boolean(agent.dialogueMode);
  agent.memory = Array.isArray(agent.memory) ? agent.memory : (agent.memory ? [agent.memory] : []);
  agent.lastThoughtMemoryIds = Array.isArray(agent.lastThoughtMemoryIds) ? agent.lastThoughtMemoryIds : null;
  agent.memoryMeta = Array.isArray(agent.memoryMeta) ? agent.memoryMeta : [];
  agent.topicMemories = Array.isArray(agent.topicMemories) ? agent.topicMemories : [];
  agent.reflectionRecords = Array.isArray(agent.reflectionRecords) ? agent.reflectionRecords : [];
  agent.goals = Array.isArray(agent.goals) ? agent.goals.filter((goal) => goal && typeof goal === "object").map((goal) => ({
    ...goal,
    id: String(goal.id || `${agent.id}-goal-${Math.random().toString(36).slice(2, 8)}`),
    title: String(goal.title || "未命名目标").slice(0, 100),
    objective: goal.objective && typeof goal.objective === "object" ? goal.objective : { type: "explore_unknown" },
    target: Math.max(1, Number(goal.target) || 1),
    progress: Math.max(0, Number(goal.progress) || 0),
    priority: Math.max(0.1, Math.min(1, Number(goal.priority) || 0.5)),
    status: ["active", "paused", "completed", "abandoned"].includes(goal.status) ? goal.status : "active",
    sourceMemoryIds: Array.isArray(goal.sourceMemoryIds) ? goal.sourceMemoryIds : [],
    createdDay: Math.max(0, Number(goal.createdDay) || 0),
    updatedDay: Math.max(0, Number(goal.updatedDay ?? goal.createdDay) || 0),
  })) : [];
  agent.personalityProfile = agent.personalityProfile && typeof agent.personalityProfile === "object" ? agent.personalityProfile : {};
  agent.personalityProfile.tags = Array.isArray(agent.personalityProfile.tags) ? agent.personalityProfile.tags.filter(Boolean).slice(0, 8) : [];
  agent.personalityProfile.tendencies = Array.isArray(agent.personalityProfile.tendencies) ? agent.personalityProfile.tendencies.filter(Boolean).slice(0, 8) : [];
  agent.personalityProfile.hypotheses = Array.isArray(agent.personalityProfile.hypotheses) ? agent.personalityProfile.hypotheses.filter((item) => item && typeof item === "object" && item.statement).map((item, index) => ({
    id: item.id || `${agent.id}-hypothesis-${index}`,
    statement: normalizeHypothesisText(item.statement),
    normalized: item.normalized || normalizeHypothesisText(item.statement).toLowerCase(),
    confidence: hypothesisConfidence(item.confidence),
    supportCount: Math.max(0, Number(item.supportCount) || 0),
    counterCount: Math.max(0, Number(item.counterCount) || 0),
    sourceMemoryIds: Array.isArray(item.sourceMemoryIds) ? item.sourceMemoryIds.slice(-12) : [],
    counterEvidence: Array.isArray(item.counterEvidence) ? item.counterEvidence.slice(-12) : [],
    themes: Array.isArray(item.themes) ? item.themes.slice(0, 6) : memoryThemesForText(item.statement),
    createdDay: Math.max(0, Number(item.createdDay) || 0),
    lastUpdatedDay: Math.max(0, Number(item.lastUpdatedDay ?? item.createdDay) || 0),
    status: item.status || "tentative",
  })).filter((item) => item.statement).slice(-12) : [];
  // Migrate old labels once as weak hypotheses. This preserves old saves while
  // making clear that a label is only an uncertain observation.
  if (!agent.personalityProfile.hypotheses.length && agent.personalityProfile.tags.length) {
    agent.personalityProfile.hypotheses = agent.personalityProfile.tags.map((tag, index) => ({
      id: `${agent.id}-legacy-hypothesis-${index}`,
      statement: normalizeHypothesisText(tag),
      normalized: normalizeHypothesisText(tag).toLowerCase(),
      confidence: 0.35,
      supportCount: 0,
      counterCount: 0,
      sourceMemoryIds: [],
      counterEvidence: [],
      themes: memoryThemesForText(tag),
      createdDay: 0,
      lastUpdatedDay: 0,
      status: "tentative",
    }));
  }
  agent.personalityProfile.evidence = Array.isArray(agent.personalityProfile.evidence) ? agent.personalityProfile.evidence.slice(-12) : [];
  agent.lastReflectionDay = Number.isFinite(Number(agent.lastReflectionDay)) ? Number(agent.lastReflectionDay) : -1;
  agent.reflectionCallsToday = Math.max(0, Number(agent.reflectionCallsToday) || 0);
  agent.lastMemoryOrganizationDay = Math.max(0, Number(agent.lastMemoryOrganizationDay) || 0);
  agent.memoryMeta = agent.memory.map((entry, index) => {
    const existing = agent.memoryMeta[index];
    if (existing && Number.isFinite(Number(existing.importance))) return {
      id: existing.id || `${agent.id}-memory-${index}`,
      type: existing.type === "reflection" ? "reflection" : "observation",
      createdDay: Math.max(0, Number(existing.createdDay) || 0),
      lastAccessDay: Math.max(0, Number(existing.lastAccessDay ?? existing.createdDay) || 0),
      importance: Math.max(1, Math.min(10, Number(existing.importance))),
      importanceSource: existing.importanceSource || "rule",
      importanceReason: existing.importanceReason || "按记忆事件类型评分",
      lastAccessTurn: Math.max(0, Number(existing.lastAccessTurn) || 0),
      lastRetrievalReason: existing.lastRetrievalReason || "",
      lastRelevance: existing.lastRelevance != null && Number.isFinite(Number(existing.lastRelevance)) ? Number(existing.lastRelevance) : null,
      lastRetrievalScore: existing.lastRetrievalScore != null && Number.isFinite(Number(existing.lastRetrievalScore)) ? Number(existing.lastRetrievalScore) : null,
      lastRetrievalRank: existing.lastRetrievalRank != null && Number.isFinite(Number(existing.lastRetrievalRank)) ? Number(existing.lastRetrievalRank) : null,
      lastRetrievalDay: existing.lastRetrievalDay != null && Number.isFinite(Number(existing.lastRetrievalDay)) ? Number(existing.lastRetrievalDay) : null,
      sourceMemoryIds: Array.isArray(existing.sourceMemoryIds) ? existing.sourceMemoryIds : [],
      themes: Array.isArray(existing.themes) && existing.themes.length ? existing.themes : memoryThemesForText(entry),
    };
    const dayMatch = String(entry).match(/^第(\d+)日/);
    return {
      id: `${agent.id}-memory-${index}`,
      type: "observation",
      createdDay: dayMatch ? Number(dayMatch[1]) : Math.max(0, Number(state.day) || 0),
      lastAccessDay: dayMatch ? Number(dayMatch[1]) : Math.max(0, Number(state.day) || 0),
      importance: memoryImportanceScore(entry),
      importanceSource: "rule",
      importanceReason: "旧存档按事件关键词补齐评分",
      lastAccessTurn: 0,
      sourceMemoryIds: [],
      lastRetrievalReason: "",
      lastRelevance: null,
      lastRetrievalScore: null,
      lastRetrievalRank: null,
      lastRetrievalDay: null,
      themes: memoryThemesForText(entry),
    };
  });
  state.memoryAccessTurn = Math.max(state.memoryAccessTurn, ...agent.memoryMeta.map((meta) => Number(meta.lastAccessTurn) || 0));
  agent.lastReflectionMemoryIndex = Math.max(0, Math.min(agent.memory.length, Number(agent.lastReflectionMemoryIndex) || 0));
  agent.knownFacts = [...new Set([...(agent.knownFacts || []).filter((fact) => ![
    "沙漠会让口渴度快速下降",
    "生命值低于30时应避免主动攻击和狩猎，若正在搏斗应优先逃走",
    "饱食度或水分降到30以下时必须优先寻找食物或水源，而不是进行普通探索",
    "每移动一格消耗8点体力；砍伐或采矿消耗12点；每次原灵搏斗攻击消耗15点；野兽每轮会让在场原灵各消耗20点体力",
    "每天最多有3次行动；移动1格和每项有效行动各消耗1次，观察不消耗。",
    "每天饱食度先减少8点，再检查体力恢复；当天消耗后饱食度低于45%时不能恢复体力。若准备休息且预计会低于45%，背包有食物时可先吃东西",
    "森林中有野兽，危险与食物机会并存",
    "被杀死后会掉落携带的物品",
    "每天行动结算时先消耗8点饱食度，再检查体力恢复；结算后饱食度达到45%会恢复10点体力，低于45%则不恢复。因此行动开始时饱食度不高于52%时，当天体力不会恢复；这只是状态规则，不要求提前进食，是否吃东西由自己决定",
  ].includes(fact)), ...BASE_KNOWN_FACTS])];
  agent.discoveredFacts = Array.isArray(agent.discoveredFacts) ? agent.discoveredFacts : [];
  agent.inventory = { coal: 0, food: 0, wood: 0, stone: 0, fire: 0, ...(agent.inventory || {}) };
  if (agent.coal && !agent.inventory.coal) agent.inventory.coal = agent.coal;
  agent.stoneAge = Boolean(agent.stoneAge);
  agent.stoneTool = Boolean(agent.stoneTool);
  if (agent.stoneTool) agent.stoneAge = true;
  const fireKnowledgeEvidence = agent.fireRecipeDiscovered || (agent.inventory.coal > 0 && agent.inventory.wood > 0)
    || agent.inventory.fire > 0
    || (state.eventHistory || []).some((event) => event.title === `${agent.name} 学会生火` || event.title === `${agent.name} 发现生火方法`);
  agent.fireRecipeDiscovered = Boolean(fireKnowledgeEvidence);
  if (!fireKnowledgeEvidence) {
    agent.knownFacts = agent.knownFacts.filter((fact) => fact !== FIRE_RECIPE_FACT);
    agent.discoveredFacts = agent.discoveredFacts.filter((fact) => fact !== FIRE_RECIPE_FACT);
  } else if (!agent.knownFacts.includes(FIRE_RECIPE_FACT)) {
    agent.knownFacts.push(FIRE_RECIPE_FACT);
    if (!BASE_KNOWN_FACTS.includes(FIRE_RECIPE_FACT) && !agent.discoveredFacts.includes(FIRE_RECIPE_FACT)) agent.discoveredFacts.push(FIRE_RECIPE_FACT);
  }
  const stoneAgeEvidence = agent.stoneAgeKnowledgeDiscovered || (agent.inventory.stone > 0 && agent.inventory.wood > 0) || agent.stoneAge || agent.stoneTool;
  agent.stoneAgeKnowledgeDiscovered = Boolean(stoneAgeEvidence);
  if (stoneAgeEvidence) {
    STONE_TECH_FACTS.forEach((fact) => {
      if (!agent.knownFacts.includes(fact)) agent.knownFacts.push(fact);
      if (!agent.discoveredFacts.includes(fact)) agent.discoveredFacts.push(fact);
    });
  }
  agent.knownTerrain = agent.knownTerrain && typeof agent.knownTerrain === "object" ? agent.knownTerrain : {};
  agent.inbox = Array.isArray(agent.inbox) ? agent.inbox : [];
  agent.knownAgents ||= {};
  agent.ambition = typeof agent.ambition === "string" ? agent.ambition.slice(0, 120) : "";
  agent.temperature = Math.max(0, Math.min(1.5, Number.isFinite(Number(agent.temperature)) ? Number(agent.temperature) : 0.7));
  agent.privateIntent = agent.privateIntent && typeof agent.privateIntent === "object" ? agent.privateIntent : null;
  agent.relations = agent.relations && typeof agent.relations === "object" && !Array.isArray(agent.relations) ? agent.relations : {};
  Object.keys(agent.relations).forEach((id) => {
    const relation = agent.relations[id] || {};
    agent.relations[id] = {
      trust: clampRelationValue(relation.trust ?? RELATION_DEFAULTS.trust),
      resentment: clampRelationValue(relation.resentment ?? RELATION_DEFAULTS.resentment),
      fear: clampRelationValue(relation.fear ?? RELATION_DEFAULTS.fear),
      history: Array.isArray(relation.history) ? relation.history.slice(-MAX_RELATION_HISTORY) : [],
    };
  });
  agent.visibleAgentIds = Array.isArray(agent.visibleAgentIds) ? agent.visibleAgentIds : [];
  agent.incomingOffers = Array.isArray(agent.incomingOffers) ? agent.incomingOffers : [];
  agent.beastEncounter = agent.beastEncounter || null;
  agent.combatWith = agent.combatWith || null;
  agent.followingId = typeof agent.followingId === "string" ? agent.followingId : null;
  agent.lastAction = agent.lastAction || "observe";
  agent.curiosity = Math.max(0, Math.min(100, Number.isFinite(Number(agent.curiosity)) ? Number(agent.curiosity) : 65));
  agent.observeStreak = Math.max(0, Number.isFinite(Number(agent.observeStreak)) ? Number(agent.observeStreak) : 0);
  agent.alive = agent.alive !== false;
  agent.deathReason = agent.deathReason || (agent.alive === false && agent.status && agent.status !== "已死亡" ? agent.status : "");
  if (agent.alive !== false) agent.health = Math.min(maxHealthFor(agent), Math.max(0, Number(agent.health) || 0));
  return agent;
}

function learnFact(agent, fact) {
  ensureAgentData(agent);
  if (!agent.knownFacts.includes(fact)) agent.knownFacts.push(fact);
  if (!BASE_KNOWN_FACTS.includes(fact) && !agent.discoveredFacts.includes(fact)) agent.discoveredFacts.push(fact);
}

function unlockFireKnowledge(agent) {
  if ((agent.inventory?.coal || 0) <= 0 || (agent.inventory?.wood || 0) <= 0 || agent.knownFacts.includes(FIRE_RECIPE_FACT)) return;
  agent.fireRecipeDiscovered = true;
  learnFact(agent, FIRE_RECIPE_FACT);
  appendMemory(agent, `第${state.day}日确认：同时拥有煤炭和木材时可以生火`);
  addEvent(`${agent.name} 发现生火方法`, `${agent.name}同时拥有煤炭和木材后，确认可以将两者组合成火种。`, `第 ${state.day} 日`);
}

function unlockStoneAgeKnowledge(agent) {
  if ((agent.inventory?.stone || 0) <= 0 || (agent.inventory?.wood || 0) <= 0 || STONE_TECH_FACTS.every((fact) => agent.knownFacts.includes(fact))) return;
  agent.stoneAgeKnowledgeDiscovered = true;
  STONE_TECH_FACTS.forEach((fact) => learnFact(agent, fact));
  appendMemory(agent, `第${state.day}日确认：同时拥有石料和木材时可以进入石器时代`);
  addEvent(`${agent.name} 发现石器时代`, `${agent.name}同时拥有石料和木材后，确认可以进入石器时代，并进一步制造石制工具。`, `第 ${state.day} 日`);
}

function unknownFacts(agent) {
  return knowledgeCatalog().filter((fact) => !(agent.knownFacts || []).includes(fact));
}

function inventoryTotal(agent) {
  return ["coal", "food", "wood", "stone"].reduce((sum, key) => sum + Number(agent.inventory?.[key] || 0), 0);
}

function addItem(agent, key, amount = 1) {
  if (key === "water" || amount <= 0) return 0;
  const room = Math.max(0, CARRY_CAPACITY - inventoryTotal(agent));
  const added = Math.min(amount, room);
  agent.inventory[key] = (agent.inventory[key] || 0) + added;
  if (added) {
    unlockFireKnowledge(agent);
    unlockStoneAgeKnowledge(agent);
  }
  return added;
}

function isAdjacent(a, b) {
  return Boolean(a && b && Math.abs(a.x - b.x) + Math.abs(a.y - b.y) <= 1);
}

function directFollowers(agent) {
  return state.agents.filter((other) => other.alive !== false && other.followingId === agent.id);
}

function followGroup(agent) {
  if (!agent) return [];
  const root = state.agents.find((candidate) => candidate.id === agent.followingId) ? followRoot(agent) : agent;
  const group = [];
  const queue = [root];
  const seen = new Set();
  while (queue.length) {
    const current = queue.shift();
    if (!current || seen.has(current.id)) continue;
    seen.add(current.id);
    group.push(current);
    directFollowers(current).forEach((follower) => queue.push(follower));
  }
  return group;
}

function followRoot(agent) {
  let current = agent;
  const seen = new Set();
  while (current?.followingId && !seen.has(current.id)) {
    seen.add(current.id);
    const parent = state.agents.find((candidate) => candidate.id === current.followingId && candidate.alive !== false);
    if (!parent) break;
    current = parent;
  }
  return current || agent;
}

function followCount(agent) {
  return Math.max(0, followGroup(agent).length - 1);
}

function followCostMultiplier(agent) {
  return Math.max(0.5, 1 - followCount(agent) * 0.1);
}

function maxHealthFor(agent) {
  return Math.round(100 * (1 + followCount(agent) * 0.1));
}

function attackDamageFor(agent, baseDamage) {
  const base = Number(baseDamage || 0) * (agent.hunger < SURVIVAL_URGENT_LEVEL ? 0.5 : 1);
  return Math.max(0, Math.round(base + followCount(agent) * 20 + (agent.stoneTool ? STONE_TOOL_ATTACK_BONUS : 0)));
}

function spendStamina(agent, cost) {
  agent.stamina = Math.max(0, agent.stamina - Number(cost || 0) * followCostMultiplier(agent));
  return agent.stamina > 0;
}

function spendAction(agent, action) {
  if (action === "observe") return true;
  ensureAgentData(agent);
  if (agent.actionsUsed >= MAX_ACTIONS_PER_DAY) return false;
  agent.actionsUsed += 1;
  const thirstyMove = action === "move" && agent.hydration < SURVIVAL_URGENT_LEVEL;
  spendStamina(agent, thirstyMove ? THIRSTY_MOVE_STAMINA_COST : ACTION_STAMINA_COST[action] ?? 4);
  return true;
}

const state = {
  archiveId: createArchiveId(),
  archiveTurns: [],
  worldName: "晨雾大陆",
  selectedTerrain: "plains",
  isPainting: false,
  isPlacingAgent: false,
  isRunning: false,
  simulationTimer: null,
  simulationMode: "auto",
  nextDayReady: false,
  thoughtRefreshInProgress: false,
  dayInProgress: false,
  debugThoughtsOpen: false,
  debugLog: [],
  worldRevision: 0,
  day: 0,
  model: {
    ...DEFAULT_MODEL_CONFIG,
  },
  modelPool: [],
  modelAssignments: {},
  modelUnavailable: {},
  dialoguePairsToday: [],
  memoryImportanceReviewCursor: 0,
  memoryAccessTurn: 0,
  memorySortMode: "recent",
  memoryViewMode: "all",
  memoryFocusTarget: null,
  memoryRetrievalContexts: new Map(),
  memoryEmbeddingUnavailableKey: "",
  memoryRetrievalMode: "关键词回退",
  pendingReflectionAgentIds: [],
  pendingModelFailure: null,
  pendingRound: null,
  activeAgentId: "lin",
  agents: createInitialAgents(),
  map: [],
  beasts: [],
  footprints: [],
  shrubs: {},
  droppedItems: {},
  combats: {},
  promises: [],
  socialStatsToday: emptySocialStats(),
  socialStatsTotal: emptySocialStats(),
  eventHistory: [
    { title: "世界已准备就绪", description: "先编辑地图，再让原灵进入晨雾大陆。", time: "现在", active: true },
    { title: "等待第一个文明跃迁", description: "语言、协作或冲突将在这里被记录。", time: "—", active: false },
  ],
};

function createArchiveId() {
  return `world-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const escapeHtml = (value = "") => String(value).replace(/[&<>\"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[char]));
function memoryAnchorId(agentId, index) {
  return `memory-${String(agentId).replace(/[^a-zA-Z0-9_-]/g, "_")}-${index}`;
}
function memoryAnchorId(agentId, index) {
  return `memory-${String(agentId).replace(/[^a-zA-Z0-9_-]/g, "_")}-${index}`;
}

function seededTerrain(x, y) {
  if ((x < 3 && y > 7) || (x === 3 && y > 10) || (x === 4 && y === 13)) return "water";
  if ((x > 20 && y < 4) || (x === 19 && y < 2) || (x === 21 && y === 5)) return "mountain";
  if ((x > 21 && y > 10) || (x === 20 && y > 12) || (x === 23 && y === 9)) return "desert";
  if ((x === 5 && y === 7) || (x === 9 && y === 6) || (x === 17 && y === 9) || (x === 14 && y === 12) || (x === 7 && y === 12)) return "shrub";
  if ((x === 17 && y === 3) || (x === 18 && y === 4) || (x === 14 && y === 6) || (x === 20 && y === 7)) return "coal";
  return "plains";
}

function forestPatches() {
  const seen = new Set();
  const patches = [];
  state.map.forEach((row, y) => row.forEach((terrain, x) => {
    const start = `${x},${y}`;
    if (terrain !== "forest" || seen.has(start)) return;
    const patch = [];
    const queue = [[x, y]];
    seen.add(start);
    while (queue.length) {
      const [cx, cy] = queue.shift();
      patch.push({ x: cx, y: cy });
      [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dy]) => {
        const nx = cx + dx;
        const ny = cy + dy;
        const key = `${nx},${ny}`;
        if (nx >= 0 && nx < MAP_COLS && ny >= 0 && ny < MAP_ROWS && state.map[ny][nx] === "forest" && !seen.has(key)) {
          seen.add(key);
          queue.push([nx, ny]);
        }
      });
    }
    patches.push(patch);
  }));
  return patches;
}

function generateForestPatches(map, count = 2 + Math.floor(Math.random() * 3)) {
  const occupied = new Set();
  const patches = [];
  const candidates = [];
  for (let y = 1; y < MAP_ROWS - 1; y += 1) {
    for (let x = 1; x < MAP_COLS - 1; x += 1) candidates.push({ x, y });
  }
  for (let patchIndex = 0; patchIndex < count; patchIndex += 1) {
    let center = null;
    for (let attempt = 0; attempt < 40 && !center; attempt += 1) {
      const candidate = candidates[Math.floor(Math.random() * candidates.length)];
      const clear = !occupied.has(`${candidate.x},${candidate.y}`)
        && ![...occupied].some((key) => {
          const [x, y] = key.split(",").map(Number);
          return Math.abs(x - candidate.x) <= 3 && Math.abs(y - candidate.y) <= 3;
        });
      if (clear) center = candidate;
    }
    if (!center) {
      center = candidates.find((candidate) => ![...occupied].some((key) => {
        const [x, y] = key.split(",").map(Number);
        return Math.abs(x - candidate.x) <= 3 && Math.abs(y - candidate.y) <= 3;
      }));
    }
    if (!center) break;

    const targetSize = 4 + Math.floor(Math.random() * 5);
    const cells = [center];
    const keys = new Set([`${center.x},${center.y}`]);
    while (cells.length < targetSize) {
      const frontier = [];
      cells.forEach(({ x, y }) => [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dy]) => {
        const nx = x + dx;
        const ny = y + dy;
        const key = `${nx},${ny}`;
        if (nx >= center.x - 1 && nx <= center.x + 1 && ny >= center.y - 1 && ny <= center.y + 1 && !keys.has(key)) frontier.push({ x: nx, y: ny });
      }));
      if (!frontier.length) break;
      const next = frontier[Math.floor(Math.random() * frontier.length)];
      cells.push(next);
      keys.add(`${next.x},${next.y}`);
    }
    cells.forEach(({ x, y }) => {
      map[y][x] = "forest";
      occupied.add(`${x},${y}`);
    });
    patches.push(cells);
  }
  return patches;
}

function randomMapCell() {
  return { x: Math.floor(Math.random() * MAP_COLS), y: Math.floor(Math.random() * MAP_ROWS) };
}

function placeBeastsForForestPatches() {
  state.beasts = [];
  ensureBeastsForMap();
}

function ensureBeastsForMap() {
  state.beasts ||= [];
  const desired = Math.max(1, forestPatches().length || 0);
  for (let index = state.beasts.length; index < desired; index += 1) {
    const patches = forestPatches();
    const home = patches[index]?.[Math.floor(Math.random() * patches[index].length)] || randomMapCell();
    const maxHealth = BEAST_HEALTH_MIN + Math.floor(Math.random() * (BEAST_HEALTH_MAX - BEAST_HEALTH_MIN + 1));
    state.beasts.push({
      id: `beast-${state.day}-${index}-${home.x}-${home.y}`,
      x: home.x, y: home.y,
      health: maxHealth, maxHealth,
      attack: BEAST_ATTACK_MIN + Math.floor(Math.random() * (BEAST_ATTACK_MAX - BEAST_ATTACK_MIN + 1)),
      alive: true,
    });
  }
}

function createMap() {
  state.map = Array.from({ length: MAP_ROWS }, (_, y) => Array.from({ length: MAP_COLS }, (_, x) => seededTerrain(x, y)));
  generateForestPatches(state.map, 3);
  state.shrubs = {};
  placeBeastsForForestPatches();
  state.agents.forEach((agent) => discoverLocal(agent));
  observeEncounters();
}

let archiveSaveTimer = null;
let archiveSaveQueue = Promise.resolve();
let archiveSaveError = "";

function archiveSnapshot() {
  return {
    archiveId: state.archiveId,
    worldName: state.worldName,
    day: state.day,
    simulationMode: state.simulationMode,
    activeAgentId: state.activeAgentId,
    map: state.map,
    agents: state.agents,
    beasts: state.beasts,
    footprints: state.footprints,
    shrubs: state.shrubs,
    droppedItems: state.droppedItems,
    combats: state.combats,
    promises: state.promises,
    socialStatsTotal: state.socialStatsTotal,
    dialoguePairsToday: state.dialoguePairsToday,
    memoryImportanceReviewCursor: state.memoryImportanceReviewCursor,
    memoryAccessTurn: state.memoryAccessTurn,
    pendingRound: state.pendingRound,
  };
}

function buildArchive() {
  return {
    format: "yuan-chu-jing-world-archive",
    schemaVersion: 1,
    archiveId: state.archiveId,
    savedAt: new Date().toISOString(),
    snapshot: archiveSnapshot(),
    events: state.eventHistory || [],
    turns: state.archiveTurns || [],
  };
}

function saveLocal({ force = false } = {}) {
  try { localStorage.setItem("yuan-chu-jing-active-archive", state.archiveId); } catch {}
  if (state.dayInProgress && !force) return;
  const status = $("#archiveStatus");
  if (status) status.textContent = "正在保存到本地存档…";
  clearTimeout(archiveSaveTimer);
  archiveSaveTimer = setTimeout(() => persistArchive(), 450);
}

function persistArchive() {
  const archive = buildArchive();
  archiveSaveQueue = archiveSaveQueue.then(async () => {
    const response = await fetch("/api/archive/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(archive),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "存档写入失败");
    archiveSaveError = "";
    const status = $("#archiveStatus");
    if (status) status.textContent = `本地存档已保存 · 第${state.day}日`;
    return result;
  }).catch((error) => {
    archiveSaveError = error.message || "本地存档服务不可用";
    const status = $("#archiveStatus");
    if (status) status.textContent = `本地存档失败：${archiveSaveError}`;
    console.warn("本地存档写入失败", error);
  });
  return archiveSaveQueue;
}

async function flushArchiveSave() {
  if (state.dayInProgress) throw new Error("当前轮次尚未完成；完成后会自动保存稳定存档");
  clearTimeout(archiveSaveTimer);
  archiveSaveTimer = null;
  await persistArchive();
  if (archiveSaveError) throw new Error(archiveSaveError);
}

function applyArchive(archive) {
  if (!archive || archive.format !== "yuan-chu-jing-world-archive" || archive.schemaVersion !== 1 || !archive.snapshot) {
    throw new Error("文件不是受支持的原初之境世界存档");
  }
  const saved = archive.snapshot;
  if (!Array.isArray(saved.map) || saved.map.length !== MAP_ROWS || saved.map.some((row) => !Array.isArray(row) || row.length !== MAP_COLS)) {
    throw new Error("存档地图尺寸与当前版本不兼容");
  }
  state.archiveId = archive.archiveId || saved.archiveId || createArchiveId();
  state.archiveTurns = Array.isArray(archive.turns) ? archive.turns : [];
  Object.assign(state, saved, {
    eventHistory: Array.isArray(archive.events) ? archive.events : [],
    archiveTurns: state.archiveTurns,
    isRunning: false,
    simulationTimer: null,
    dayInProgress: false,
    nextDayReady: false,
    pendingModelFailure: null,
    simulationMode: saved.simulationMode === "manual" ? "manual" : "auto",
    beasts: Array.isArray(saved.beasts) ? saved.beasts : [],
    footprints: Array.isArray(saved.footprints) ? saved.footprints : [],
    shrubs: saved.shrubs && typeof saved.shrubs === "object" ? saved.shrubs : {},
    droppedItems: saved.droppedItems || {},
    combats: saved.combats || {},
    promises: Array.isArray(saved.promises) ? saved.promises : [],
    socialStatsToday: emptySocialStats(),
    socialStatsTotal: { ...emptySocialStats(), ...(saved.socialStatsTotal || {}) },
    agents: (saved.agents || []).map((agent) => ensureAgentData(agent)),
  });
  state.memoryRetrievalContexts = new Map();
  state.memoryEmbeddingUnavailableKey = "";
  state.modelAssignments = {};
  state.modelUnavailable = {};
  state.thoughtRefreshInProgress = false;
  state.debugLog = [];
  state.isRunning = false;
  state.dayInProgress = false;
  state.worldRevision += 1;
  pruneFootprints();
  if (!saved.beasts) placeBeastsForForestPatches();
  else ensureBeastsForMap();
  state.agents.forEach((agent) => { agent.dayActions = []; agent.dayActionDetails = []; agent.plannedActions = []; agent.dialogueMode = false; });
  state.agents.forEach((agent) => discoverLocal(agent));
  observeEncounters();
  updateWorldIdentity();
  renderMap();
  renderAgents();
  renderEventTimeline();
  updateSimulationModeUi();
}

function pruneFootprints() {
  state.footprints = (state.footprints || []).filter((footprint) => state.day - Number(footprint.day) < FOOTPRINT_LIFETIME_DAYS);
}

function footprintsAt(x, y) {
  pruneFootprints();
  return state.footprints.filter((footprint) => footprint.x === x && footprint.y === y);
}

function visibleBeastFootprints(beast) {
  pruneFootprints();
  const visible = [];
  [[0, 0], [0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dy]) => {
    footprintsAt(beast.x + dx, beast.y + dy).forEach((footprint) => visible.push({ footprint, distance: Math.abs(dx) + Math.abs(dy) }));
  });
  return visible.sort((a, b) => Number(b.footprint.day) - Number(a.footprint.day) || a.distance - b.distance);
}

function beastDirectionForFootprint(beast, footprint) {
  const dx = footprint.x - beast.x;
  const dy = footprint.y - beast.y;
  if (Math.abs(dx) + Math.abs(dy) > 0) {
    if (Math.abs(dx) >= Math.abs(dy)) return dx > 0 ? "E" : "W";
    return dy > 0 ? "S" : "N";
  }
  return ["N", "E", "S", "W"].includes(footprint.direction) ? footprint.direction : null;
}

function recordFootprint(agent, fromX, fromY, toX, toY) {
  const dx = toX - fromX;
  const dy = toY - fromY;
  const direction = Object.entries(directions).find(([, [dirX, dirY]]) => dirX === dx && dirY === dy)?.[0];
  if (!direction || direction === "stay") return;
  state.footprints ||= [];
  state.footprints.push({ agentId: agent.id, name: agent.name, x: toX, y: toY, fromX, fromY, direction, day: state.day });
  pruneFootprints();
}

async function loadLocal() {
  try {
    let archive = null;
    try {
      const response = await fetch("/api/archive/active");
      if (response.ok) {
        const result = await response.json();
        if (result.format === "yuan-chu-jing-world-archive") archive = result;
      }
    } catch {}
    if (archive) {
      applyArchive(archive);
      return;
    }
    const saved = JSON.parse(localStorage.getItem("yuan-chu-jing-prototype"));
    if (!saved || !Array.isArray(saved.map) || saved.map.length !== MAP_ROWS || saved.map.some((row) => !Array.isArray(row) || row.length !== MAP_COLS)) {
      saveLocal();
      return;
    }
    Object.assign(state, saved, { isRunning: false, simulationTimer: null, simulationMode: saved.simulationMode === "manual" ? "manual" : "auto", nextDayReady: false, selectedTerrain: "plains", isPainting: false, isPlacingAgent: false, shrubs: saved.shrubs && typeof saved.shrubs === "object" ? saved.shrubs : {}, beasts: Array.isArray(saved.beasts) ? saved.beasts : [], footprints: Array.isArray(saved.footprints) ? saved.footprints : [], droppedItems: saved.droppedItems || {}, combats: saved.combats || {}, eventHistory: Array.isArray(saved.eventHistory) && saved.eventHistory.length ? saved.eventHistory : state.eventHistory });
    pruneFootprints();
    if (!saved.beasts) placeBeastsForForestPatches();
    else ensureBeastsForMap();
    // Credentials stay session-only; model preferences load separately from local storage.
    state.model = { ...DEFAULT_MODEL_CONFIG };
    state.modelPool = [];
    state.modelAssignments = {};
    state.modelUnavailable = {};
    state.dialoguePairsToday = [];
    state.agents = (state.agents || []).map((agent) => ensureAgentData({
      hunger: 70, stamina: 80, health: 100, alive: true, status: "观察中", thought: "我正在观察附近的地形和资源。", thoughtSource: "演示决策说明", ...agent,
    }));
    if (!saved.beasts) state.agents.forEach((agent) => { agent.beastEncounter = null; });
    createInitialAgents().forEach((template) => {
      if (!state.agents.some((agent) => agent.id === template.id)) state.agents.push(ensureAgentData(template));
    });
    state.agents.forEach((agent) => discoverLocal(agent));
    observeEncounters();
    saveLocal();
  } catch (error) {
    console.warn("本地世界读取失败", error);
  }
}

async function exportWorldArchive() {
  try {
    await flushArchiveSave();
    const response = await fetch(`/api/archive/download?id=${encodeURIComponent(state.archiveId)}`);
    if (!response.ok) throw new Error("存档文件尚未写入本地，请确认本地 Python 服务正在运行");
    const link = document.createElement("a");
    const url = URL.createObjectURL(await response.blob());
    link.href = url;
    link.download = `原初之境-${state.worldName}-第${state.day}日.html`;
    link.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    alert(error.message || "导出存档失败");
  }
}

async function importWorldArchive(file) {
  if (!file) return;
  try {
    let archive;
    const text = await file.text();
    if (file.name.toLowerCase().endsWith(".json")) archive = JSON.parse(text);
    else {
      const document = new DOMParser().parseFromString(text, "text/html");
      const data = document.querySelector("#yuan-chu-jing-archive");
      if (!data) throw new Error("文件中没有找到原初之境机器存档数据");
      archive = JSON.parse(data.textContent);
    }
    if (!confirm(`导入“${archive.snapshot?.worldName || "未命名世界"}”并切换当前世界？当前世界会先自动保存。`)) return;
    await flushArchiveSave();
    applyArchive(archive);
    state.archiveId = createArchiveId();
    state.archiveTurns = Array.isArray(archive.turns) ? archive.turns : [];
    addEvent("已从存档导入世界", `已恢复至第 ${state.day} 日；原存档文件保持不变，本地继续模拟将建立独立副本。`, "存档导入");
    saveLocal();
    updateModelInputs();
    updatePlacementUi();
  } catch (error) {
    alert(error.message || "导入存档失败");
  }
}

function renderMap() {
  renderMapAxes();
  const map = $("#worldMap");
  map.innerHTML = "";
  state.map.forEach((row, y) => row.forEach((terrain, x) => {
    const tile = document.createElement("button");
    const shrubStage = terrain === "shrub" ? shrubStageAt(x, y) : null;
    tile.type = "button";
    tile.className = `map-tile ${terrain}${shrubStage ? ` shrub-${shrubStage}` : ""}`;
    tile.dataset.x = x;
    tile.dataset.y = y;
    tile.setAttribute("role", "gridcell");
    tile.title = tileTitle(terrain, x, y);
    decorateFootprints(tile, x, y);
    decorateTile(tile, terrain, x, y);
    const dropped = state.droppedItems[`${x},${y}`];
    if (dropped) {
      const dropPin = document.createElement("span");
      dropPin.className = "drop-pin";
      dropPin.textContent = "▣";
      const info = dropInfoAt(x, y);
      const pickerText = info?.已由原灵拾取 ? `；已由${info.已由原灵拾取.名字}先行拾取` : "";
      dropPin.title = `掉落物：${Object.entries(info?.剩余物品 || {}).map(([key, value]) => `${ITEM_LABELS[key] || key}${value}份`).join("、")}${pickerText}`;
      tile.appendChild(dropPin);
    }
    decorateBeast(tile, x, y);
    map.appendChild(tile);
  }));
  state.map.forEach((row, y) => row.forEach((_, x) => {
    const tile = map.querySelector(`[data-x="${x}"][data-y="${y}"]`);
    decorateAgents(tile, x, y);
  }));
  renderBeastRoster();
  $("#mapTileCount").textContent = MAP_COLS * MAP_ROWS;
}

function decorateFootprints(tile, x, y) {
  const footprints = footprintsAt(x, y);
  if (!tile || !footprints.length) return;
  const marker = document.createElement("span");
  marker.className = "footprint-pin";
  marker.textContent = "👣";
  marker.title = footprints.map((footprint) => `${footprint.name} · 第${footprint.day}日 · ${state.day - footprint.day}日前`).join("\n");
  tile.appendChild(marker);
  tile.classList.add("has-footprint");
  tile.title += ` · 足迹 ${footprints.map((footprint) => `${footprint.name}（${state.day - footprint.day}日前）`).join("、")}`;
}

function beastAt(x, y) {
  return (state.beasts || []).find((beast) => beast.alive !== false && beast.x === x && beast.y === y) || null;
}

function decorateBeast(tile, x, y) {
  const beast = beastAt(x, y);
  if (!tile || !beast) return;
  const pin = document.createElement("span");
  pin.className = "beast-pin";
  pin.textContent = "兽";
  pin.title = `野兽 · 生命 ${beast.health}/${beast.maxHealth} · 攻击 ${beast.attack}`;
  pin.setAttribute("aria-label", pin.title);
  const stats = document.createElement("span");
  stats.className = "beast-hover-stats";
  stats.textContent = `生命 ${beast.health}/${beast.maxHealth} · 攻击 ${beast.attack}`;
  tile.appendChild(pin);
  tile.appendChild(stats);
  tile.title += ` · 野兽生命 ${beast.health}/${beast.maxHealth} · 攻击 ${beast.attack}`;
}

function renderBeastRoster() {
  const roster = $("#beastRoster");
  if (!roster) return;
  const beasts = (state.beasts || []).filter((beast) => beast.alive !== false);
  roster.innerHTML = `<span class="beast-rule-note">野兽会在全地图随机移动，平原、水域、森林等任何地形都可能遇到</span>${beasts.length ? beasts.map((beast, index) => `<span class="beast-record"><b>野兽 ${index + 1}</b><span>位置 ${beast.x}, ${beast.y}</span><span>生命 ${beast.health}/${beast.maxHealth}</span><span>攻击 ${beast.attack}</span></span>`).join("") : `<span class="beast-empty">当前没有存活的野兽</span>`}`;
}

function renderMapAxes() {
  const xAxis = $("#mapXAxis");
  const yAxis = $("#mapYAxis");
  if (!xAxis || !yAxis) return;
  xAxis.innerHTML = Array.from({ length: MAP_COLS }, (_, index) => `<span>${index}</span>`).join("");
  yAxis.innerHTML = Array.from({ length: MAP_ROWS }, (_, index) => `<span>${index}</span>`).join("");
}

function decorateAgents(tile, x, y) {
  const occupants = state.agents.filter((agent) => agent.alive !== false && agent.x === x && agent.y === y);
  if (!tile || !occupants.length) return;
  const pin = document.createElement("span");
  pin.className = "agent-pin";
  pin.textContent = occupants.length === 1 ? occupants[0].name : String(occupants.length);
  pin.title = occupants.map((agent) => agent.name).join("、");
  tile.title += ` · 原灵：${pin.title}`;
  tile.appendChild(pin);
}

// Shrubs cycle through three observable states on the same map cell:
// ripe (harvestable) -> picked (the day it was harvested) -> growing ->
// ripe again. Regrowth is derived from state.day so it survives reloads and
// world resets instead of depending on per-day bookkeeping.
function shrubStageAt(x, y) {
  const record = state.shrubs?.[`${x},${y}`];
  const pickedDay = Number(record?.pickedDay);
  if (!Number.isFinite(pickedDay)) return "ripe";
  const elapsed = state.day - pickedDay;
  if (elapsed >= SHRUB_REGROW_DAYS) return "ripe";
  return elapsed <= 0 ? "picked" : "growing";
}

function shrubDaysUntilRipe(x, y) {
  const record = state.shrubs?.[`${x},${y}`];
  const pickedDay = Number(record?.pickedDay);
  if (!Number.isFinite(pickedDay)) return 0;
  return Math.max(0, SHRUB_REGROW_DAYS - (state.day - pickedDay));
}

function markShrubPicked(x, y, day = state.day) {
  state.shrubs ||= {};
  state.shrubs[`${x},${y}`] = { pickedDay: day };
}

function clearShrubRecord(x, y) {
  if (state.shrubs) delete state.shrubs[`${x},${y}`];
}

function coordLabel(x, y) {
  return `${x}, ${y}`;
}

function tileTitle(terrain, x, y) {
  const stage = terrain === "shrub" ? shrubStageAt(x, y) : null;
  const label = stage ? `${SHRUB_STAGE_LABELS[stage]}灌木` : (terrainLabels[terrain] || terrain);
  const ripeHint = stage && stage !== "ripe" ? ` · 距恢复成熟 ${shrubDaysUntilRipe(x, y)} 天` : "";
  return `${label} · 坐标 ${coordLabel(x, y)}${ripeHint}`;
}

function decorateTile(tile, terrain, x, y) {
  if (terrain === "shrub") {
    const stage = shrubStageAt(x, y);
    const pin = document.createElement("span");
    pin.className = `resource-pin shrub shrub-${stage}`;
    pin.textContent = stage === "ripe" ? "✦" : stage === "growing" ? "❧" : "◦";
    tile.appendChild(pin);
    return;
  }
  if (terrain === "coal") {
    const pin = document.createElement("span");
    pin.className = "resource-pin coal";
    pin.textContent = "◆";
    tile.appendChild(pin);
  }
}

function applyTileAppearance(tile, terrain, x, y) {
  if (!tile) return;
  const stage = terrain === "shrub" ? shrubStageAt(x, y) : null;
  tile.className = `map-tile ${terrain}${stage ? ` shrub-${stage}` : ""}`;
  if (tile.dataset) { tile.dataset.x = x; tile.dataset.y = y; }
  tile.title = tileTitle(terrain, x, y);
  tile.innerHTML = "";
  decorateTile(tile, terrain, x, y);
  decorateBeast(tile, x, y);
}

function renderAgents() {
  observeEncounters();
  const list = $("#agentList");
  list.innerHTML = "";
  const activeIndex = state.agents.findIndex((agent) => agent.id === state.activeAgentId);
  if (activeIndex > 0) state.agents.unshift(state.agents.splice(activeIndex, 1)[0]);
  state.agents.forEach((agent) => {
    ensureAgentData(agent);
    const card = document.createElement("button");
    card.type = "button";
    card.className = `agent-card ${agent.id === state.activeAgentId ? "selected" : ""}`;
    card.dataset.id = agent.id;
    card.draggable = agent.id !== state.activeAgentId;
    const status = agent.alive === false
      ? `已死亡：${agent.deathReason || agent.status || "原因未记录"}`
      : agent.status || "观察中";
    const thought = agent.thought || "我正在观察附近的地形和资源。";
    const thoughtSource = agent.thoughtSource || "演示决策说明";
    const inventory = agent.inventory || {};
    const inventoryText = `煤${inventory.coal || 0} · 食${inventory.food || 0} · 木${inventory.wood || 0} · 石${inventory.stone || 0}`;
    const knownTileCount = Object.keys(agent.knownTerrain || {}).length;
    const plannedSummary = (agent.plannedActions || []).map((action) => actionDisplayName(action)).join(" → ") || "未提供";
    const actionSummary = (agent.dayActionDetails || []).join("；") || "尚未行动";
    const leader = agent.followingId ? state.agents.find((candidate) => candidate.id === agent.followingId) : null;
    const groupFollowers = followCount(agent);
    const technology = agent.stoneTool ? "石制工具" : agent.stoneAge ? "石器时代" : "未进入石器时代";
    card.innerHTML = `<span class="agent-avatar ${escapeHtml(agent.avatarColor)} ${agent.alive === false ? "dead" : ""}">${escapeHtml(agent.name)}</span><span><span class="agent-name">${escapeHtml(agent.name)}</span><span class="agent-trait">${escapeHtml(agent.trait)}</span><span class="agent-status ${agent.alive === false ? "dead-text" : ""}">${escapeHtml(status)}</span></span><span class="agent-stats"><span>饱食 ${Math.round(agent.hunger ?? 0)}%</span><span>水分 ${Math.round(agent.hydration ?? 0)}%</span><span>体力 ${Math.round(agent.stamina ?? 0)}%</span><span>生命 ${Math.round(agent.health ?? 0)}/${maxHealthFor(agent)}</span><span>求知 ${agent.curiosity ?? 0}%</span><span>行动 ${agent.actionsUsed || 0}/${MAX_ACTIONS_PER_DAY}</span></span><span class="agent-knowledge">常识 ${agent.knownFacts.length} 条 · 已知地块 ${knownTileCount} 格 · 未知知识 ${unknownFacts(agent).length} 条 · 技术 ${escapeHtml(technology)} · 物品 ${escapeHtml(inventoryText)}</span><span class="agent-follow-state">${leader ? `跟随：${escapeHtml(leader.name)}` : directFollowers(agent).length ? `带领：${directFollowers(agent).map((follower) => escapeHtml(follower.name)).join("、")}` : "未加入跟随链"} · 链内跟随人数 ${groupFollowers}</span><span class="agent-action-log"><b>模型计划顺序</b>：${escapeHtml(plannedSummary)}</span><span class="agent-action-log"><b>本轮实际行动</b>：${escapeHtml(actionSummary)}</span><span class="agent-thought-box"><span class="agent-thought-head">${escapeHtml(thoughtSource)}<i></i></span><span class="agent-thought">${escapeHtml(thought)}</span></span>`;
    const neighbors = agent.alive === false ? [] : livingNeighbors(agent);
    const activeGoals = (agent.goals || []).filter((goal) => goal.status === "active");
    card.innerHTML += `<span class="agent-social">身边：${escapeHtml(neighbors.map((other) => other.name).join("、") || "无人")}</span>`;
    if (activeGoals.length) card.innerHTML += `<span class="agent-action-log"><b>当前目标</b>：${activeGoals.map((goal) => `${escapeHtml(goal.title)} ${goal.progress}/${goal.target}`).join("；")}</span>`;
    if (agent.lastSpeech) card.innerHTML += `<span class="agent-speech">第${agent.lastSpeech.day}日 · 对${escapeHtml(agent.lastSpeech.to)}：“${escapeHtml(agent.lastSpeech.content)}”</span>`;
    if (agent.ambition) card.innerHTML += `<span class="agent-action-log"><b>私有野心</b>：${escapeHtml(agent.ambition)}</span>`;
    if (agent.privateIntent?.content) card.innerHTML += `<span class="agent-action-log"><b>私下打算</b>（第${Number(agent.privateIntent.day) || 0}日${escapeHtml(agent.privateIntent.context || "")} · 仅玩家可见）：${escapeHtml(agent.privateIntent.content)}</span>`;
    const relationViews = relationsForContext(agent, 3);
    if (relationViews.length) card.innerHTML += `<span class="agent-social">关系：${relationViews.map((relation) => `${escapeHtml(relation.名字)}·${escapeHtml(relation.印象)}（信任${relation.信任}/怨恨${relation.怨恨}/畏惧${relation.畏惧}）`).join("；")}</span>`;
    list.appendChild(card);
  });
  $("#agentCount").textContent = String(state.agents.length).padStart(2, "0");
  const active = state.agents.find((agent) => agent.id === state.activeAgentId) || state.agents[0];
  if (active) {
    $("#promptPreview").textContent = `你是「${active.name}」——一个${active.trait}。饱食度${active.hunger ?? 0}%，水分${active.hydration ?? 0}%，两者都是越高越安全。请根据眼前的资源、关系与记忆决定下一步行动，并说明理由。`;
    $("#agentMemoryHeading").textContent = `${active.name} · 私有经历`;
    const rankedMemoryRows = rankAgentMemories(active, state.memoryRetrievalContexts.get(active.id)).map(({ entry, index, meta, recency, relevance, relevanceTerms, score }, rank) => ({
      entry,
      index,
      meta,
      recency,
      relevance,
      relevanceTerms,
      score,
      rank: rank + 1,
    }));
    const memoryRankById = new Map(rankedMemoryRows.map(({ meta, rank }) => [meta.id, rank]));
    let memoryRows = rankedMemoryRows.sort(state.memorySortMode === "important"
      ? (a, b) => b.meta.importance - a.meta.importance || b.score - a.score || b.index - a.index
      : (a, b) => b.index - a.index);
    const thoughtMemoryIds = new Set(active.lastThoughtMemoryIds || []);
    if (state.memoryViewMode === "thought") memoryRows = memoryRows.filter(({ meta }) => thoughtMemoryIds.has(meta.id));
    memoryRows = memoryRows.slice(0, 30);
    const focusedMemory = state.memoryFocusTarget?.agentId === active.id
      ? rankedMemoryRows.find(({ index }) => index === state.memoryFocusTarget.index)
      : null;
    if (focusedMemory && !memoryRows.some(({ index }) => index === focusedMemory.index)) memoryRows.push(focusedMemory);
    const renderedMemoryRows = memoryRows.map(({ entry, index, meta, recency, relevance, relevanceTerms, score, rank }) => {
      const decay = Math.round(memoryRecencyScore(meta) * 100);
      const label = meta.type === "reflection" ? "反思" : "经历";
      const ratingSource = meta.importanceSource === "model" ? "模型复核" : meta.importanceSource === "pending" ? "待模型复核" : "规则评分";
      const sourceLinks = (meta.sourceMemoryIds || []).map((id) => {
        const sourceIndex = active.memoryMeta.findIndex((candidate) => candidate.id === id);
        const sourceRank = memoryRankById.get(id);
        return sourceIndex < 0 || !sourceRank ? null : { sourceIndex, sourceRank };
      }).filter(Boolean).sort((a, b) => a.sourceRank - b.sourceRank)
        .map(({ sourceIndex, sourceRank }) => `<a href="#${memoryAnchorId(active.id, sourceIndex)}" data-memory-jump data-memory-agent="${escapeHtml(active.id)}" data-memory-index="${sourceIndex}">#${sourceRank}</a>`);
      const sources = sourceLinks.length ? `来源：${sourceLinks.join("、")}` : "来源：原始经历";
      const reason = meta.importanceReason || (meta.importanceSource === "pending" ? "暂用4分，等待批量复核" : "按事件类型估分");
      const vectorMode = state.memoryRetrievalContexts.get(active.id)?.mode === "语义向量";
      const contextReason = relevanceTerms.length ? `关键词命中：${relevanceTerms.join("、")}` : vectorMode ? "当前查询与记忆的语义向量相似度" : "关键词回退检索";
      const shownRelevance = Number.isFinite(meta.lastRelevance) ? meta.lastRelevance : relevance;
      const shownScore = Number.isFinite(meta.lastRetrievalScore) ? meta.lastRetrievalScore : score;
      const shownRank = Number.isFinite(meta.lastRetrievalRank) ? meta.lastRetrievalRank : rank;
      const latestRetrieval = meta.lastRetrievalReason || "最近一次检索未入选";
      const retrievalDay = Number.isFinite(meta.lastRetrievalDay) ? `最近检索：第${meta.lastRetrievalDay}日` : "尚无检索记录";
      const anchor = memoryAnchorId(active.id, index);
      const focusedClass = state.memoryFocusTarget?.agentId === active.id && state.memoryFocusTarget.index === index ? " memory-focused" : "";
      return `<p id="${anchor}" class="memory-entry${focusedClass}"><strong class="memory-number">#${rank}</strong><small>第${Number(meta.createdDay) || 0}日 · ${label} · 重要性${meta.importance}/10 · ${ratingSource} · 近期性${decay}% · 相关性${Math.round(shownRelevance * 100)}% · 检索分${shownScore.toFixed(2)} · 排名${shownRank} · ${escapeHtml(latestRetrieval)}</small><br>${escapeHtml(entry)}<small class="memory-source">${sources} · ${escapeHtml(reason)} · ${escapeHtml(contextReason)} · ${escapeHtml(retrievalDay)}</small></p>`;
    }).join("");
    organizeAgentMemoryTopics(active);
    const visibleTopics = state.memoryViewMode === "thought"
      ? (active.topicMemories || []).filter((topic) => thoughtMemoryIds.has(topic.id))
      : (active.topicMemories || []);
    const renderedTopicRows = visibleTopics.map((topic) => {
      const sourceLinks = (topic.sourceMemoryIds || []).map((id) => {
        const sourceIndex = active.memoryMeta.findIndex((candidate) => candidate.id === id);
        const sourceRank = memoryRankById.get(id);
        return sourceIndex < 0 || !sourceRank ? null : `<a href="#${memoryAnchorId(active.id, sourceIndex)}" data-memory-jump data-memory-agent="${escapeHtml(active.id)}" data-memory-index="${sourceIndex}">#${sourceRank}</a>`;
      }).filter(Boolean).slice(-8);
      return `<p class="memory-topic-entry"><strong>主题摘要 · ${escapeHtml(topic.label || memoryThemeLabel(topic.theme))}</strong><small>更新于第${Number(topic.updatedDay) || 0}日 · 重要性${Number(topic.importance) || 1}/10</small><br>${escapeHtml(topic.summary || "尚无摘要")}<small class="memory-source">来源：${sourceLinks.length ? sourceLinks.join("、") : "原始经历"}</small></p>`;
    }).join("");
    $("#agentMemoryContent").innerHTML = `${renderedTopicRows}${renderedMemoryRows || "<p>尚无经历记录</p>"}`;
    $("[data-memory-sort='recent']")?.classList.toggle("selected", state.memorySortMode === "recent");
    $("[data-memory-sort='important']")?.classList.toggle("selected", state.memorySortMode === "important");
    $("[data-memory-sort='recent']")?.setAttribute("aria-pressed", String(state.memorySortMode === "recent"));
    $("[data-memory-sort='important']")?.setAttribute("aria-pressed", String(state.memorySortMode === "important"));
    $("[data-memory-scope='thought']")?.classList.toggle("selected", state.memoryViewMode === "thought");
    $("[data-memory-scope='thought']")?.setAttribute("aria-pressed", String(state.memoryViewMode === "thought"));
    const thoughtScopeButton = $("[data-memory-scope='thought']");
    if (thoughtScopeButton) {
      thoughtScopeButton.disabled = !Array.isArray(active.lastThoughtMemoryIds);
      thoughtScopeButton.textContent = `本轮使用 (${active.lastThoughtMemoryIds?.length || 0})`;
    }
    const retrievalStatus = $("#memoryRetrievalStatus");
    if (retrievalStatus) retrievalStatus.textContent = `记忆检索：${state.memoryRetrievalMode}`;
  }
  renderFollowPanel();
  renderKnowledgePanel();
  renderSocialStatsPanel();
}

function renderSocialStatsPanel() {
  const list = $("#socialStatsList");
  if (!list) return;
  const today = { ...emptySocialStats(), ...(state.socialStatsToday || {}) };
  const total = { ...emptySocialStats(), ...(state.socialStatsTotal || {}) };
  list.innerHTML = Object.entries(SOCIAL_STAT_LABELS).map(([key, label]) => `<li class="knowledge-row"><span class="knowledge-fact">${escapeHtml(label)}</span><span class="knowledge-status ${total[key] ? "known" : "unfound"}">今日${today[key]} · 累计${total[key]}</span></li>`).join("");
}

function renderKnowledgePanel() {
  const innate = $("#innateKnowledgeList");
  const unknown = $("#unknownKnowledgeList");
  if (!innate || !unknown) return;
  innate.innerHTML = BASE_KNOWN_FACTS.map((fact) => `<li>${escapeHtml(fact)}</li>`).join("");
  const agents = state.agents || [];
  unknown.innerHTML = knowledgeCatalog().map((fact) => {
    const knowers = agents.filter((agent) => (agent.knownFacts || []).includes(fact));
    const knowersText = knowers.length ? knowers.map((agent) => escapeHtml(agent.name)).join("、") : "尚无人得知";
    const status = knowers.length ? "已被发现" : "未被发现";
    return `<li class="knowledge-row"><span class="knowledge-fact">${escapeHtml(fact)}</span><span class="knowledge-status ${knowers.length ? "known" : "unfound"}">${status} · ${knowersText}</span></li>`;
  }).join("");
}

function renderFollowPanel() {
  const panel = $("#followRelationsContent");
  if (!panel) return;
  const roots = state.agents.filter((agent) => agent.alive !== false && !agent.followingId);
  const relationships = roots.flatMap((root) => {
    const group = followGroup(root);
    if (group.length < 2) return [];
    const links = [];
    group.forEach((member) => directFollowers(member).forEach((follower) => links.push(`<li><b>${escapeHtml(follower.name)}</b> → ${escapeHtml(member.name)}</li>`)));
    return `<section class="follow-group"><strong>${escapeHtml(root.name)} · ${group.length - 1} 人跟随</strong><ul>${links.join("")}</ul><small>同步行动 · 消耗减少 · 生命上限与攻击力提升</small></section>`;
  });
  panel.innerHTML = relationships.join("") || `<p class="follow-empty">暂无跟随关系。相邻或同格时，原灵可以选择跟随另一方。</p>`;
}

function actionDisplayName(action) {
  const value = String(action || "");
  if (directions[value]) return `移动${MOVE_DIRECTION_LABELS[value] || value}`;
  return ACTION_LABELS[value] || value;
}

function addDebugLog(entry) {
  state.debugLog = [...(state.debugLog || []), { time: new Date().toLocaleTimeString("zh-CN", { hour12: false }), ...entry, thought: String(entry.thought || "模型没有返回独立思考文本") }].slice(-60);
  renderDebugPanel();
}

function recordDayAction(agent, action, detail = action) {
  agent.dayActions ||= [];
  agent.dayActionDetails ||= [];
  agent.dayActions.push(action);
  agent.dayActionDetails.push(detail);
}

function recordDayActivity(agent, detail) {
  if (!detail) return;
  agent.dayActionDetails ||= [];
  agent.dayActionDetails.push(detail);
}

function renderDebugPanel() {
  const panel = $("#modelDebugPanel");
  const content = $("#modelDebugContent");
  if (!panel || !content) return;
  panel.open = Boolean(state.debugThoughtsOpen);
  content.innerHTML = (state.debugLog || []).slice().reverse().map((entry) => `<article class="debug-entry"><header><strong>${escapeHtml(entry.agentName || "模型")}</strong><span>${escapeHtml(entry.time || "")}</span><span>${escapeHtml(entry.phase || "模型思考")}</span></header><div class="debug-block"><b>模型思考过程</b><pre>${escapeHtml(entry.thought || "模型没有返回独立思考文本")}</pre></div></article>`).join("") || `<p class="debug-empty">尚未记录模型思考。点击“刷新原灵想法”或开始演化后，这里会显示模型返回的思考文本。</p>`;
}

function updateWorldIdentity() {
  $("#worldNameDisplay").textContent = state.worldName;
  $("#worldNameInput").value = state.worldName;
  $("#simClock").textContent = state.day ? `第 ${state.day} 日` : "等待演化启动";
}

function updateSimulationModeUi() {
  const modeButton = $("#simulationModeBtn");
  const nextDayButton = $("#nextDayBtn");
  if (modeButton) {
    modeButton.textContent = state.simulationMode === "manual" ? "手动模式" : "自动模式";
    modeButton.classList.toggle("active", state.simulationMode === "manual");
    modeButton.title = state.simulationMode === "manual" ? "当前为手动模式，点击切换为自动模式" : "当前为自动模式，点击切换为手动模式";
  }
  if (nextDayButton) {
    nextDayButton.classList.toggle("hidden", !(state.simulationMode === "manual" && state.nextDayReady));
    nextDayButton.disabled = state.dayInProgress || !state.isRunning;
  }
}

function updateRunWorldButton() {
  const button = $("#runWorldBtn");
  if (!button) return;
  if (state.pendingModelFailure && !state.isRunning) {
    button.innerHTML = '<span class="play-icon">↻</span>重新尝试';
    button.title = "修复模型连接后，重试未完成的本轮模拟";
  } else if (state.isRunning) {
    button.innerHTML = '<span class="play-icon">Ⅱ</span>暂停演化';
    button.title = "暂停演化";
  } else {
    button.innerHTML = '<span class="play-icon">▶</span>开始演化';
    button.title = "开始演化";
  }
}

function markModelFailure(error, phase = "模型请求") {
  const failure = error instanceof Error ? error : new Error(String(error || "模型不可用"));
  failure.modelFailure = true;
  failure.modelPhase = phase;
  return failure;
}

// Keep a round-start snapshot so a failed model request can be retried without
// leaving a half-simulated day or duplicating actions.
function createRoundSnapshot() {
  return JSON.parse(JSON.stringify({
    day: state.day,
    map: state.map,
    agents: state.agents,
    beasts: state.beasts,
    footprints: state.footprints,
    shrubs: state.shrubs,
    droppedItems: state.droppedItems,
    combats: state.combats,
    promises: state.promises,
    socialStatsToday: state.socialStatsToday,
    socialStatsTotal: state.socialStatsTotal,
    dialoguePairsToday: state.dialoguePairsToday,
    memoryImportanceReviewCursor: state.memoryImportanceReviewCursor,
    memoryAccessTurn: state.memoryAccessTurn,
    eventHistory: state.eventHistory,
    archiveTurns: state.archiveTurns,
  }));
}

function restoreRoundSnapshot(snapshot) {
  if (!snapshot) return;
  Object.assign(state, {
    day: snapshot.day,
    map: snapshot.map || [],
    agents: (snapshot.agents || []).map((agent) => ensureAgentData(agent)),
    beasts: snapshot.beasts || [],
    footprints: snapshot.footprints || [],
    shrubs: snapshot.shrubs || {},
    droppedItems: snapshot.droppedItems || {},
    combats: snapshot.combats || {},
    promises: snapshot.promises || [],
    socialStatsToday: { ...emptySocialStats(), ...(snapshot.socialStatsToday || {}) },
    socialStatsTotal: { ...emptySocialStats(), ...(snapshot.socialStatsTotal || {}) },
    dialoguePairsToday: snapshot.dialoguePairsToday || [],
    memoryImportanceReviewCursor: snapshot.memoryImportanceReviewCursor || 0,
    memoryAccessTurn: snapshot.memoryAccessTurn || 0,
    eventHistory: snapshot.eventHistory || [],
    archiveTurns: snapshot.archiveTurns || [],
  });
  state.memoryRetrievalContexts = new Map();
  state.modelAssignments = {};
  state.modelUnavailable = {};
  state.agents.forEach((agent) => { agent.dialogueMode = false; });
  pruneFootprints();
}

function pauseSimulationForModelFailure(error) {
  const detail = error?.message || "模型请求失败，未能完成本轮模拟";
  state.isRunning = false;
  state.nextDayReady = false;
  clearTimeout(state.simulationTimer);
  state.simulationTimer = null;
  state.pendingModelFailure = { phase: error?.modelPhase || "模型请求", message: detail, day: state.day };
  state.model.connected = false;
  setConnectionUi(false, "模型断开");
  if ($("#worldStatus")) $("#worldStatus").textContent = "模型故障，已暂停";
  if ($(".status-dot")) $(".status-dot").style.background = "#c45e4b";
  if ($("#connectionHint")) $("#connectionHint").textContent = `模型请求失败（${error?.modelPhase || "模型请求"}），模拟已暂停：${detail}；修复后点击上方“重新尝试”`;
  state.agents.forEach((agent) => { agent.dialogueMode = false; });
  addEvent("模拟已暂停：模型不可用", `关键模型请求在重试后仍失败（${error?.modelPhase || "模型请求"}）：${detail}。当前世界不会自动进入下一天；修复模型连接后点击“开始演化”重试。`, `第 ${state.day} 日`);
  updateSimulationModeUi();
  updateRunWorldButton();
  saveLocal({ force: true });
}

function updateModelInputs() {
  const provider = $("#providerSelect");
  const model = $("#modelInput");
  const embeddingModel = $("#embeddingModelInput");
  const endpoint = $("#endpointInput");
  const apiKey = $("#apiKeyInput");
  if (provider) provider.value = state.model.provider;
  if (model) model.value = state.model.model;
  if (embeddingModel) {
    embeddingModel.value = state.model.embeddingModel || "";
    embeddingModel.placeholder = state.model.provider === "本地 Ollama" ? "已下载的向量模型，如 bge-m3" : state.model.provider === "Azure OpenAI" ? "Azure 中的 Embedding 部署名称" : "如 text-embedding-v3；留空尝试服务商默认值";
  }
  if (endpoint) endpoint.value = state.model.endpoint;
  if (apiKey) apiKey.value = state.model.apiKey || "";
  const hint = $("#connectionHint");
  if (hint) hint.textContent = state.model.provider === "本地 Ollama" ? "本地 Ollama：无需 API Key" : state.model.provider === "千问兼容接口" ? "千问兼容接口：需要该平台 API Key" : "当前为演示模式";
  renderModelPool();
}

function modelProviderOptions(selected = "OpenAI 兼容接口") {
  return ["OpenAI 兼容接口", "本地 Ollama", "千问兼容接口", "Azure OpenAI", "自定义端点"]
    .map((provider) => `<option value="${escapeHtml(provider)}"${provider === selected ? " selected" : ""}>${escapeHtml(provider)}</option>`)
    .join("");
}

function renderModelPool() {
  const list = $("#modelPoolList");
  if (!list) return;
  list.className = "model-pool-list";
  list.innerHTML = (Array.isArray(state.modelPool) ? state.modelPool : []).map((config, index) => `<div class="model-pool-row" data-model-index="${index}">
    <label>服务商<select data-model-field="provider">${modelProviderOptions(config.provider)}</select></label>
    <label>模型<input data-model-field="model" value="${escapeHtml(config.model || "")}" placeholder="模型名称"></label>
    <label>Endpoint<input data-model-field="endpoint" value="${escapeHtml(config.endpoint || "")}" placeholder="https://.../v1"></label>
    <label>API Key<input data-model-field="apiKey" type="password" value="${escapeHtml(config.apiKey || "")}" placeholder="留空则复用主模型 Key"></label>
    <button class="model-pool-remove" data-model-remove type="button">移除备用模型</button>
  </div>`).join("");
}

function safeModelPreference(config = {}) {
  return {
    provider: String(config.provider || "OpenAI 兼容接口").trim(),
    model: String(config.model || "").trim(),
    embeddingModel: String(config.embeddingModel || "").trim(),
    endpoint: String(config.endpoint || "").trim(),
  };
}

function saveModelPreferences() {
  try {
    const preferences = {
      version: 2,
      primary: safeModelPreference(state.model),
      backups: (Array.isArray(state.modelPool) ? state.modelPool : []).map(safeModelPreference),
    };
    localStorage.setItem(MODEL_PREFERENCES_STORAGE_KEY, JSON.stringify(preferences));
  } catch (error) {
    console.warn("模型偏好保存失败", error);
  }
}

function loadModelPreferences() {
  try {
    const preferences = JSON.parse(localStorage.getItem(MODEL_PREFERENCES_STORAGE_KEY) || "null");
    if (!preferences || ![1, 2].includes(preferences.version) || !preferences.primary) return;
    state.model = { ...DEFAULT_MODEL_CONFIG, ...safeModelPreference(preferences.primary), apiKey: "", connected: false };
    state.modelPool = (Array.isArray(preferences.backups) ? preferences.backups : []).map((config) => ({
      ...safeModelPreference(config), apiKey: "", connected: false,
    }));
  } catch (error) {
    console.warn("模型偏好读取失败", error);
  }
}

function addModelPoolConfig() {
  state.modelPool ||= [];
  state.modelPool.push({ provider: "OpenAI 兼容接口", model: "", endpoint: "", apiKey: "", connected: false });
  saveModelPreferences();
  renderModelPool();
}

function updateModelPoolField(event) {
  const row = event.target.closest?.("[data-model-index]");
  const field = event.target.dataset?.modelField;
  if (!row || !field) return;
  const config = state.modelPool?.[Number(row.dataset.modelIndex)];
  if (!config) return;
  config[field] = String(event.target.value || "").trim();
  state.modelAssignments = {};
  saveModelPreferences();
}

function removeModelPoolConfig(event) {
  if (!event.target.matches?.("[data-model-remove]")) return;
  const row = event.target.closest?.("[data-model-index]");
  if (!row) return;
  state.modelPool.splice(Number(row.dataset.modelIndex), 1);
  state.modelAssignments = {};
  saveModelPreferences();
  renderModelPool();
}

function addEvent(title, description, time = "现在") {
  state.eventHistory = Array.isArray(state.eventHistory) ? state.eventHistory : [];
  state.eventHistory.unshift({ title, description, time, active: true });
  state.eventHistory.forEach((event, index) => { event.active = index === 0; });
  renderEventTimeline();
  saveLocal();
}

function renderEventTimeline() {
  const timeline = $("#eventTimeline");
  if (!timeline) return;
  timeline.innerHTML = "";
  (state.eventHistory || []).forEach((event) => {
    const item = document.createElement("div");
    item.className = `timeline-event ${event.active ? "active" : ""}`;
    item.innerHTML = `<span class="event-time">${escapeHtml(event.time || "—")}</span><span class="event-marker"></span><div><strong>${escapeHtml(event.title || "未命名事件")}</strong><p>${escapeHtml(event.description || "")}</p></div>`;
    timeline.appendChild(item);
  });
}

function paintTile(tile) {
  if (!tile) return;
  const x = Number(tile.dataset.x);
  const y = Number(tile.dataset.y);
  state.map[y][x] = state.selectedTerrain;
  // Beasts are not tied to terrain; painting a tile does not remove one.
  // Hand-painted or replaced terrain drops any regrowth record, so a new
  // shrub starts ripe and a stale stage cannot leak onto the cell.
  clearShrubRecord(x, y);
  applyTileAppearance(tile, state.selectedTerrain, x, y);
  decorateAgents(tile, x, y);
  saveLocal();
}

function updatePlacementUi() {
  const button = $("#moveAgentBtn");
  const hint = $("#placementHint");
  const active = state.agents.find((agent) => agent.id === state.activeAgentId);
  button.classList.toggle("active", state.isPlacingAgent);
  button.textContent = state.isPlacingAgent ? "✓ 结束调整位置" : "◎ 调整原灵位置";
  hint.classList.toggle("hidden", !state.isPlacingAgent);
  if (state.isPlacingAgent) hint.textContent = active ? `正在放置「${active.name}」：点击任意地图格` : "先在右侧选择一个原灵";
  $("#worldMap").classList.toggle("placing-agent", state.isPlacingAgent);
}

function placeActiveAgent(tile) {
  const agent = state.agents.find((item) => item.id === state.activeAgentId);
  if (!agent || agent.alive === false) return;
  const oldX = agent.x;
  const oldY = agent.y;
  agent.x = Number(tile.dataset.x);
  agent.y = Number(tile.dataset.y);
  agent.beastEncounter = null;
  if (agent.combatWith) {
    const other = state.agents.find((item) => item.id === agent.combatWith);
    clearCombat(agent, other);
  }
  const visible = discoverLocal(agent);
  observeEncounters();
  agent.status = "由玩家调整位置";
  appendMemory(agent, `第${state.day}日被世界塑造者移动至（${agent.x},${agent.y}），并观察当前位置及四邻`);
  addEvent(`${agent.name} 的位置被调整`, `世界塑造者将${agent.name}从（${oldX},${oldY}）移动到（${agent.x},${agent.y}）；它已记住当前位置和${Math.max(0, visible.length - 1)}个相邻地块。`, state.day ? `第 ${state.day} 日` : "世界塑造阶段");
  renderMap();
  renderAgents();
  saveLocal();
}

function resetAgentKnowledgeForTerrainChange() {
  state.agents.forEach((agent) => {
    agent.memory = [];
    agent.memoryMeta = [];
    agent.topicMemories = [];
    agent.reflectionRecords = [];
    agent.personalityProfile = { tags: [], tendencies: [], hypotheses: [], evidence: [] };
    agent.lastReflectionMemoryIndex = 0;
    agent.lastReflectionDay = -1;
    agent.reflectionCallsToday = 0;
    agent.lastMemoryOrganizationDay = 0;
    agent.lastThoughtMemoryIds = null;
    agent.knownTerrain = {};
  });
  state.memoryRetrievalContexts.clear();
  state.memoryAccessTurn = 0;
  state.memoryImportanceReviewCursor = 0;
  state.memoryRetrievalMode = "关键词回退";
}

function randomizeLivingAgentPositions() {
  const agents = state.agents.filter((agent) => agent.alive !== false);
  const candidates = [];
  state.map.forEach((row, y) => row.forEach((terrain, x) => {
    if (terrain !== "forest" && terrain !== "water") candidates.push({ x, y });
  }));
  if (candidates.length < agents.length) {
    state.map.forEach((row, y) => row.forEach((terrain, x) => {
      if (candidates.length >= agents.length || (terrain !== "forest" && terrain !== "water")) return;
      state.map[y][x] = "plains";
      candidates.push({ x, y });
    }));
  }
  for (let index = candidates.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [candidates[index], candidates[swapIndex]] = [candidates[swapIndex], candidates[index]];
  }
  agents.forEach((agent, index) => {
    const position = candidates[index] || { x: Math.floor(Math.random() * MAP_COLS), y: Math.floor(Math.random() * MAP_ROWS) };
    agent.x = position.x;
    agent.y = position.y;
    agent.beastEncounter = null;
    agent.combatWith = null;
    agent.knownTerrain = {};
    agent.visibleAgentIds = [];
    discoverLocal(agent);
  });
  state.combats = {};
  observeEncounters();
}

function randomizeMap() {
  resetAgentKnowledgeForTerrainChange();
  const types = ["plains", "plains", "plains", "plains", "water", "mountain", "desert", "shrub", "coal"];
  state.map = state.map.map((row) => row.map(() => types[Math.floor(Math.random() * types.length)]));
  generateForestPatches(state.map);
  state.shrubs = {};
  const shrubs = [[5, 7], [9, 6], [17, 9], [14, 12], [7, 12]];
  const coals = [[17, 3], [18, 4], [14, 6], [20, 7]];
  shrubs.forEach(([x, y]) => { state.map[y][x] = "shrub"; });
  coals.forEach(([x, y]) => { state.map[y][x] = "coal"; });
  placeBeastsForForestPatches();
  state.footprints = [];
  randomizeLivingAgentPositions();
  renderMap();
  renderAgents();
  saveLocal();
  addEvent("新的地貌已生成", "地形与野兽重新生成，存活原灵也已随机分散到新地图。野兽会在整张地图上移动。", "刚刚");
}

function clearMap() {
  resetAgentKnowledgeForTerrainChange();
  state.map = Array.from({ length: MAP_ROWS }, () => Array.from({ length: MAP_COLS }, () => "plains"));
  state.shrubs = {};
  state.beasts = [];
  ensureBeastsForMap();
  state.footprints = [];
  state.agents.filter((agent) => agent.alive !== false).forEach((agent) => discoverLocal(agent));
  renderMap();
  saveLocal();
  addEvent("地图已清空", "一张没有预设答案的大陆，等待你的第一笔。", "刚刚");
}

function livingNeighbors(agent) {
  return state.agents.filter((other) => other.id !== agent.id && other.alive !== false && isAdjacent(agent, other));
}

function observeEncounters() {
  const recorded = new Set();
  state.agents.filter((agent) => agent.alive !== false).forEach((agent) => {
    const neighbors = livingNeighbors(agent);
    agent.knownAgents ||= {};
    const previous = agent.visibleAgentIds || [];
    neighbors.forEach((other) => {
      const first = !agent.knownAgents[other.id];
      agent.knownAgents[other.id] = { id: other.id, name: other.name, lastSeenDay: state.day, lastSeenAt: [other.x, other.y] };
      if (!previous.includes(other.id)) {
        appendMemory(agent, `第${state.day}日${first ? "初次见到" : "再次见到"}${other.name}（${other.id}），位置（${other.x},${other.y}）；不知道其背包和私有想法`);
        const pair = combatKey(agent, other);
        if (!recorded.has(pair)) {
          addEvent(`${agent.name} 与 ${other.name} 相遇`, `双方在（${agent.x},${agent.y}）附近互相看见了对方，是否交流或离开由各自决定。`, `第 ${state.day} 日`);
          recorded.add(pair);
        }
      }
    });
    agent.visibleAgentIds = neighbors.map((other) => other.id);
  });
}

function appendMemory(agent, text) {
  const previous = Array.isArray(agent.memory) ? agent.memory : (agent.memory ? [agent.memory] : []);
  agent.memory = [...previous, text];
  agent.memoryMeta = Array.isArray(agent.memoryMeta) ? agent.memoryMeta : [];
  const assessment = memoryImportanceAssessment(text);
  agent.memoryMeta.push({
    id: `${agent.id}-memory-${agent.memory.length - 1}`,
    type: "observation",
    createdDay: state.day,
    lastAccessDay: state.day,
    importance: assessment.score ?? 4,
    importanceSource: assessment.source,
    importanceReason: assessment.reason,
    sourceMemoryIds: [],
    lastRetrievalReason: "",
    lastRelevance: null,
    lastRetrievalScore: null,
    lastRetrievalRank: null,
    lastRetrievalDay: null,
    themes: memoryThemesForText(text),
  });
}

function organizeAgentMemoryTopics(agent) {
  ensureAgentData(agent);
  const covered = new Set((agent.topicMemories || []).flatMap((topic) => topic.sourceMemoryIds || []));
  const groups = new Map();
  (agent.memory || []).forEach((entry, index) => {
    const meta = agent.memoryMeta?.[index] || {};
    if (!meta.id || meta.type === "reflection" || covered.has(meta.id)) return;
    const themes = Array.isArray(meta.themes) && meta.themes.length ? meta.themes : memoryThemesForText(entry);
    themes.forEach((theme) => {
      if (!groups.has(theme)) groups.set(theme, []);
      groups.get(theme).push({ entry: String(entry), index, meta });
    });
  });
  groups.forEach((rows, theme) => {
    if (!rows.length || theme === "other") return;
    const latest = rows.slice(-4);
    const sourceMemoryIds = rows.map((row) => row.meta.id).filter(Boolean).slice(-32);
    const summary = latest.map((row) => row.entry).join("；").slice(0, 560);
    const existing = (agent.topicMemories || []).find((topic) => topic.theme === theme);
    if (existing) {
      existing.summary = summary;
      existing.sourceMemoryIds = [...new Set([...(existing.sourceMemoryIds || []), ...sourceMemoryIds])].slice(-32);
      existing.updatedDay = state.day;
      existing.importance = Math.max(existing.importance || 1, ...rows.map((row) => Number(row.meta.importance) || 1));
    } else {
      agent.topicMemories.push({
        id: `${agent.id}-topic-${theme}`,
        type: "topic_summary",
        theme,
        label: memoryThemeLabel(theme),
        summary,
        sourceMemoryIds,
        createdDay: Number(rows[0].meta.createdDay) || state.day,
        updatedDay: state.day,
        importance: Math.max(...rows.map((row) => Number(row.meta.importance) || 1)),
        lastAccessDay: state.day,
        lastAccessTurn: 0,
      });
    }
  });
  agent.topicMemories = (agent.topicMemories || [])
    .sort((left, right) => Number(right.updatedDay || 0) - Number(left.updatedDay || 0))
    .slice(0, MAX_TOPIC_MEMORIES);
  agent.lastMemoryOrganizationDay = state.day;
  return agent.topicMemories;
}

function retrieveTopicMemories(agent, limit = MAX_TOPIC_MEMORIES_IN_CONTEXT) {
  organizeAgentMemoryTopics(agent);
  const ranked = (agent.topicMemories || []).map((topic) => {
    const relevance = memoryKeywordRelevanceScore(agent, topic.summary);
    const recency = memoryRecencyScore({ createdDay: topic.createdDay, lastAccessDay: topic.lastAccessDay ?? topic.updatedDay });
    const importance = Math.max(1, Math.min(10, Number(topic.importance) || 1)) / 10;
    return { ...topic, relevance, recency, importance, score: relevance + recency + importance };
  }).sort((left, right) => right.score - left.score || Number(right.updatedDay || 0) - Number(left.updatedDay || 0));
  const result = ranked.slice(0, Math.max(0, limit));
  result.forEach((topic) => {
    if (Number(topic.lastAccessDay) < state.day) {
      topic.lastAccessDay = state.day;
      topic.lastAccessTurn = ++state.memoryAccessTurn;
    }
  });
  return result;
}

function memoryImportanceScore(text) {
  return memoryImportanceAssessment(text).score ?? 4;
}

function memoryImportanceAssessment(text) {
  const value = String(text || "");
  const damage = value.match(/受到(\d+)点伤害/);
  if (/死亡|被杀|击杀原灵|背叛|欺骗|中毒|濒死/.test(value)) return { score: 9, source: "rule", reason: "涉及死亡、濒死、背叛或欺骗" };
  if (damage) {
    const amount = Number(damage[1]);
    return { score: amount >= 40 ? 9 : amount >= 20 ? 7 : amount >= 10 ? 5 : 3, source: "rule", reason: `按受到${amount}点伤害分级` };
  }
  if (/攻击|战斗|交易完成|拒绝了.*交易|交易.*不符|学会|发现.*方法|确认水源|进入石器|制造石制工具|成功制作火种/.test(value)) return { score: 7, source: "rule", reason: "涉及冲突、交易结果或重要发现" };
  if (/对话|发送消息|相遇|跟随|逃离|掉落物|采下野果/.test(value)) return { score: 5, source: "rule", reason: "涉及社交、移动关系或资源事件" };
  if (/观察|看见|位置|地形/.test(value)) return { score: 3, source: "rule", reason: "普通观察或位置记录" };
  return { score: null, source: "pending", reason: "事件类型不明确，等待模型批量复核" };
}

const memoryVectorRuntimeCache = new Map();
const memoryQueryVectorCache = new Map();
let memoryVectorDatabasePromise = null;

function embeddingModelName(config = state.model) {
  if (String(config.embeddingModel || "").trim()) return String(config.embeddingModel).trim();
  if (config.provider === "本地 Ollama") return "bge-m3";
  if (config.provider === "千问兼容接口" || /qianwen|dashscope/i.test(config.endpoint || "")) return "text-embedding-v3";
  if (config.provider === "Azure OpenAI") return "";
  return "text-embedding-3-small";
}

function embeddingProviderKey(config, embeddingModel) {
  return [config.provider, config.endpoint, embeddingModel].join("|");
}

function memoryVectorsEnabled() {
  readModelConfig();
  return Boolean(embeddingModelName(state.model) && (state.model.apiKey || state.model.provider === "本地 Ollama"));
}

function memoryVectorCacheKey(config, embeddingModel, agent, meta) {
  return `${embeddingProviderKey(config, embeddingModel)}|${agent.id}|${meta.id}`;
}

function openMemoryVectorDatabase() {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  if (!memoryVectorDatabasePromise) {
    memoryVectorDatabasePromise = new Promise((resolve) => {
      const request = indexedDB.open("yuan-chu-jing-memory-vectors", 1);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains("vectors")) {
          const store = database.createObjectStore("vectors", { keyPath: "key" });
          store.createIndex("agentModel", "agentModel", { unique: false });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    });
  }
  return memoryVectorDatabasePromise;
}

async function cachedVectorsForAgent(config, embeddingModel, agent) {
  const scope = `${embeddingProviderKey(config, embeddingModel)}|${agent.id}`;
  const database = await openMemoryVectorDatabase();
  let persisted = [];
  if (database) {
    persisted = await new Promise((resolve) => {
      const request = database.transaction("vectors", "readonly").objectStore("vectors").index("agentModel").getAll(scope);
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => resolve([]);
    });
    persisted.forEach((record) => memoryVectorRuntimeCache.set(record.key, record));
  }
  const rows = [];
  (agent.memory || []).forEach((text, index) => {
    const meta = agent.memoryMeta?.[index] || {};
    const key = memoryVectorCacheKey(config, embeddingModel, agent, meta);
    const cached = memoryVectorRuntimeCache.get(key);
    rows.push({ key, text, index, meta, vector: cached?.text === text ? cached.vector : null, scope });
  });
  return rows;
}

async function requestEmbeddingVectors(config, embeddingModel, input) {
  const response = await fetch("/api/embeddings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ provider: config.provider, model: config.model, embedding_model: embeddingModel, endpoint: config.endpoint, api_key: config.apiKey, input }),
  });
  let payload = {};
  try { payload = await response.json(); } catch (error) { /* 交给统一错误提示 */ }
  if (!response.ok) throw new Error(payload.error || `向量服务返回 HTTP ${response.status}`);
  if (!Array.isArray(payload.vectors) || payload.vectors.length !== input.length) throw new Error("向量服务返回数量不匹配");
  const dimensions = payload.vectors[0]?.length;
  if (!dimensions || payload.vectors.some((vector) => !Array.isArray(vector) || vector.length !== dimensions || vector.some((value) => !Number.isFinite(Number(value))))) {
    throw new Error("向量服务返回了无效向量");
  }
  return payload.vectors.map((vector) => vector.map(Number));
}

async function persistMemoryVectors(records) {
  records.forEach((record) => memoryVectorRuntimeCache.set(record.key, record));
  const database = await openMemoryVectorDatabase();
  if (!database || !records.length) return;
  await new Promise((resolve) => {
    const transaction = database.transaction("vectors", "readwrite");
    records.forEach((record) => transaction.objectStore("vectors").put(record));
    transaction.oncomplete = resolve;
    transaction.onerror = resolve;
    transaction.onabort = resolve;
  });
}

function memoryQueryText(agent) {
  const nearby = [[0, 0], [0, -1], [1, 0], [0, 1], [-1, 0]]
    .map(([dx, dy]) => state.map[agent.y + dy]?.[agent.x + dx])
    .filter(Boolean)
    .map((terrain) => terrainLabels[terrain] || terrain);
  const neighbors = livingNeighbors(agent).map((other) => other.name);
  const concerns = [];
  if (agent.hunger < SURVIVAL_URGENT_LEVEL) concerns.push("饥饿与寻找食物");
  if (agent.hydration < SURVIVAL_URGENT_LEVEL) concerns.push("口渴与寻找水源");
  if (agent.health < 40 || agent.beastEncounter || agent.combatWith) concerns.push("受伤、野兽或战斗");
  if (agent.followingId) concerns.push("跟随关系");
  if (agent.inbox?.length) concerns.push(`收到消息：${agent.inbox.at(-1).content || "对话"}`);
  return [
    `第${state.day}日，${agent.name}（${agent.trait}）在${currentTerrain(agent)}。`,
    `附近地形与资源：${[...new Set(nearby)].join("、") || "无"}。`,
    `附近原灵：${neighbors.join("、") || "无"}。`,
    `生存情况：饱食${agent.hunger}%，水分${agent.hydration}%，生命${agent.health}%。`,
    `当前关注：${concerns.join("、") || agent.lastAction || "探索与观察"}。`,
  ].join(" ");
}

async function prepareMemoryRetrievals(agents) {
  const living = agents.filter((agent) => agent.alive !== false && agent.memory?.length);
  if (!living.length) return;
  readModelConfig();
  const config = { ...state.model };
  const embeddingModel = embeddingModelName(config);
  const providerKey = embeddingProviderKey(config, embeddingModel);
  if (!embeddingModel || (!config.apiKey && config.provider !== "本地 Ollama") || state.memoryEmbeddingUnavailableKey === providerKey) {
    living.forEach((agent) => state.memoryRetrievalContexts.set(agent.id, null));
    state.memoryRetrievalMode = "关键词回退";
    return;
  }

  try {
    const rowsByAgent = new Map();
    const missing = [];
    const queries = [];
    living.forEach((agent) => {
      const rows = cachedVectorsForAgent(config, embeddingModel, agent);
      rowsByAgent.set(agent.id, rows);
      queries.push({ agent, text: memoryQueryText(agent), cacheKey: `${providerKey}|query|${agent.id}|${memoryQueryText(agent)}` });
    });
    const resolvedRows = await Promise.all([...rowsByAgent.entries()].map(async ([id, promise]) => [id, await promise]));
    resolvedRows.forEach(([id, rows]) => {
      rowsByAgent.set(id, rows);
      rows.filter((row) => !row.vector).forEach((row) => missing.push(row));
    });

    const toPersist = [];
    for (let offset = 0; offset < missing.length; offset += MAX_EMBEDDING_BATCH_SIZE) {
      const batch = missing.slice(offset, offset + MAX_EMBEDDING_BATCH_SIZE);
      const vectors = await requestEmbeddingVectors(config, embeddingModel, batch.map((row) => row.text));
      batch.forEach((row, index) => {
        row.vector = vectors[index];
        toPersist.push({ key: row.key, agentModel: row.scope, text: row.text, vector: row.vector });
      });
    }
    await persistMemoryVectors(toPersist);

    const uncachedQueries = queries.filter(({ cacheKey }) => !memoryQueryVectorCache.has(cacheKey));
    if (uncachedQueries.length) {
      const vectors = await requestEmbeddingVectors(config, embeddingModel, uncachedQueries.map(({ text }) => text));
      uncachedQueries.forEach(({ cacheKey }, index) => memoryQueryVectorCache.set(cacheKey, vectors[index]));
      while (memoryQueryVectorCache.size > 256) memoryQueryVectorCache.delete(memoryQueryVectorCache.keys().next().value);
    }
    const queryVectors = queries.map(({ cacheKey }) => memoryQueryVectorCache.get(cacheKey));
    queries.forEach(({ agent }, index) => {
      state.memoryRetrievalContexts.set(agent.id, {
        mode: "语义向量",
        queryVector: queryVectors[index],
        vectors: rowsByAgent.get(agent.id).map((row) => row.vector),
      });
    });
    state.memoryEmbeddingUnavailableKey = "";
    state.memoryRetrievalMode = "语义向量";
  } catch (error) {
    state.memoryEmbeddingUnavailableKey = providerKey;
    living.forEach((agent) => state.memoryRetrievalContexts.set(agent.id, null));
    state.memoryRetrievalMode = `关键词回退：${error.message || String(error)}`;
  }
}

function memoryRecencyScore(meta, currentDay = state.day) {
  const ageHours = Math.max(0, (currentDay - Number(meta?.lastAccessDay ?? meta?.createdDay ?? currentDay)) * 24);
  return MEMORY_RECENCY_DECAY_PER_HOUR ** ageHours;
}

function memoryKeywordRelevanceScore(agent, text) {
  const matches = memoryRelevanceTerms(agent, text);
  const termCount = memoryRelevanceTerms(agent, "").length;
  return termCount ? matches.length / termCount : 0;
}

function cosineSimilarity(left, right) {
  if (!Array.isArray(left) || !Array.isArray(right) || left.length !== right.length || !left.length) return null;
  let dot = 0;
  let leftNorm = 0;
  let rightNorm = 0;
  for (let index = 0; index < left.length; index += 1) {
    const a = Number(left[index]);
    const b = Number(right[index]);
    if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
    dot += a * b;
    leftNorm += a * a;
    rightNorm += b * b;
  }
  if (!leftNorm || !rightNorm) return null;
  return dot / Math.sqrt(leftNorm * rightNorm);
}

function memoryRelevanceTerms(agent, text) {
  const terms = new Set();
  const terrain = state.map?.[agent.y]?.[agent.x];
  if (terrainLabels[terrain]) terms.add(terrainLabels[terrain]);
  livingNeighbors(agent).forEach((other) => terms.add(other.name));
  if (agent.hydration < SURVIVAL_URGENT_LEVEL) terms.add("水");
  if (agent.hunger < SURVIVAL_URGENT_LEVEL) terms.add("食");
  if (agent.health < 40 || agent.beastEncounter || agent.combatWith) terms.add("攻击");
  if (agent.followingId) terms.add("跟随");
  const value = String(text || "");
  return [...terms].filter((term) => value.includes(term));
}

function normalizeMemoryScores(values) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  if (max === min) return values.map(() => 0);
  return values.map((value) => (value - min) / (max - min));
}

function rankAgentMemories(agent, retrievalContext = null) {
  const candidates = (agent.memory || []).map((entry, index) => {
    const meta = agent.memoryMeta?.[index] || {};
    const recency = memoryRecencyScore(meta);
    const importance = Math.max(1, Math.min(10, Number(meta.importance) || 1)) / 10;
    const semantic = retrievalContext?.mode === "语义向量"
      ? cosineSimilarity(retrievalContext.vectors?.[index], retrievalContext.queryVector)
      : null;
    const relevance = semantic === null ? memoryKeywordRelevanceScore(agent, entry) : Math.max(0, Math.min(1, (semantic + 1) / 2));
    const relevanceTerms = semantic === null ? memoryRelevanceTerms(agent, entry) : [];
    return { entry, index, meta, recency, importance, relevance, semantic, relevanceTerms };
  });
  const limit = Math.max(1, Number(retrievalContext?.limit) || MAX_RETRIEVED_MEMORIES);
  const semanticTop = [...candidates].sort((a, b) => b.relevance - a.relevance || b.index - a.index).slice(0, limit * MEMORY_SEMANTIC_OVERFETCH);
  const importantTop = [...candidates].sort((a, b) => b.importance - a.importance || b.index - a.index).slice(0, limit * MEMORY_AUXILIARY_CANDIDATE_MULTIPLIER);
  const recentTop = [...candidates].sort((a, b) => b.recency - a.recency || b.index - a.index).slice(0, limit * MEMORY_AUXILIARY_CANDIDATE_MULTIPLIER);
  const sources = new Map();
  semanticTop.forEach(({ index }) => sources.set(index, [...(sources.get(index) || []), retrievalContext?.mode === "语义向量" ? "语义相关" : "关键词相关"]));
  importantTop.forEach(({ index }) => sources.set(index, [...(sources.get(index) || []), "重要性候选"]));
  recentTop.forEach(({ index }) => sources.set(index, [...(sources.get(index) || []), "近期候选"]));
  const recencyScores = normalizeMemoryScores(candidates.map((item) => item.recency));
  const importanceScores = normalizeMemoryScores(candidates.map((item) => item.importance));
  const relevanceScores = normalizeMemoryScores(candidates.map((item) => item.relevance));
  return candidates.map((item, index) => ({
    ...item,
    score: recencyScores[index] + importanceScores[index] + relevanceScores[index],
    selectionReason: [...new Set(sources.get(item.index) || [])].join("、"),
  })).sort((a, b) => b.score - a.score || b.index - a.index);
}

function retrieveAgentMemories(agent, limit = MAX_RETRIEVED_MEMORIES, retrievalContext = null) {
  const ranked = rankAgentMemories(agent, { ...retrievalContext, limit }).filter((item) => item.selectionReason);
  const result = ranked.slice(0, limit);
  const rankByIndex = new Map(ranked.map((item, index) => [item.index, index + 1]));
  (agent.memoryMeta || []).forEach((meta) => {
    meta.lastRetrievalReason = "";
    meta.lastRetrievalRank = null;
    meta.lastRetrievalScore = null;
    meta.lastRelevance = null;
    meta.lastRetrievalDay = state.day;
  });
  ranked.forEach(({ meta, relevance, score, index }) => {
    meta.lastRetrievalRank = rankByIndex.get(index);
    meta.lastRetrievalScore = score;
    meta.lastRelevance = relevance;
  });
  result.forEach(({ meta, selectionReason }) => {
    meta.lastRetrievalReason = selectionReason;
    if (Number(meta.lastAccessDay) < state.day) meta.lastAccessDay = state.day;
    meta.lastAccessTurn = ++state.memoryAccessTurn;
  });
  return result;
}

function parseImportanceRatings(content) {
  const text = String(content || "").trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  try {
    const parsed = JSON.parse(text);
    const entries = Array.isArray(parsed) ? parsed : parsed?.ratings;
    if (!Array.isArray(entries)) return [];
    return entries.map((item) => ({
      index: Number(item?.index),
      score: Number(item?.score),
      reason: String(item?.reason || "模型按经历的个人意义复核").trim().slice(0, 100),
    })).filter((item) => Number.isInteger(item.index) && item.index >= 0 && Number.isInteger(item.score) && item.score >= 1 && item.score <= 10);
  } catch (error) {
    return [];
  }
}

async function reviewAgentMemoryImportance(agent) {
  const pending = (agent.memoryMeta || []).map((meta, index) => ({ meta, index, entry: agent.memory[index] }))
    .filter(({ meta }) => meta.importanceSource === "pending")
    .slice(0, MAX_IMPORTANCE_REVIEW_MEMORIES_PER_AGENT);
  if (!pending.length) return false;
  let result;
  try {
    result = await callModelWithFailover([
      { role: "system", content: "你是个人记忆重要性评估器。只根据给出的经历内容，评估它对经历者长期记忆和后续选择的个人意义。1分为琐碎，10分为极其深刻；不要只因措辞强烈就给高分。逐条返回JSON：{\"ratings\":[{\"index\":0,\"score\":1到10的整数,\"reason\":\"简短依据\"}]}。只能使用给出的编号，不能增删或改写经历。" },
      { role: "user", content: JSON.stringify({ 身份: { 名字: agent.name, 特质: agent.trait }, 待评经历: pending.map(({ index, entry }) => ({ index, 内容: entry })) }) },
    ], 512, agent);
  } catch (error) {
    throw markModelFailure(error, "记忆重要性复核模型请求");
  }
  const pendingIndices = new Set(pending.map(({ index }) => index));
  const ratings = parseImportanceRatings(result.content).filter((rating) => pendingIndices.has(rating.index));
  ratings.forEach(({ index, score, reason }) => {
    const meta = agent.memoryMeta[index];
    meta.importance = score;
    meta.importanceSource = "model";
    meta.importanceReason = reason;
  });
  return ratings.length > 0;
}

function reflectionImportanceSinceLast(agent) {
  const start = Math.max(0, Number(agent.lastReflectionMemoryIndex) || 0);
  return (agent.memoryMeta || []).slice(start).reduce((sum, meta) => sum + (Number(meta.importance) || 0), 0);
}

function parseReflectionResponse(content) {
  const text = String(content || "").trim()
    .replace(/^```(?:json|markdown|text)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  const results = [];
  const seenInsights = new Set();

  const sourceValues = (item) => {
    const raw = Array.isArray(item?.sourceIndices)
      ? item.sourceIndices
      : typeof item?.sourceIndices === "string"
        ? item.sourceIndices.split(/[,，、\s]+/).filter(Boolean)
      : Array.isArray(item?.statementIds)
        ? item.statementIds
        : Array.isArray(item?.source_indices)
          ? item.source_indices
        : Array.isArray(item?.sources)
          ? item.sources
          : typeof item?.sources === "string"
            ? item.sources.split(/[,，、\s]+/).filter(Boolean)
          : Array.isArray(item?.sourceMemoryIds)
            ? item.sourceMemoryIds
            : Array.isArray(item?.source_memory_ids)
              ? item.source_memory_ids
            : [item?.sourceIndex ?? item?.source ?? item?.evidence];
    return [...new Set(raw
      .concat(Array.isArray(item?.来源) ? item.来源 : [])
      .concat(typeof item?.来源 === "string" ? item.来源.split(/[,，、\s]+/).filter(Boolean) : [])
      .map((index) => {
        if (typeof index === "string") {
          const match = index.match(/(?:记忆|经历|来源|#)?\s*(\d+)/);
          return match ? Number(match[1]) : Number(index);
        }
        return Number(index);
      })
      .filter((index) => Number.isInteger(index) && index >= 0))];
  };

  const addItem = (item, depth = 0) => {
    if (depth > 6 || item == null) return;
    if (Array.isArray(item)) {
      item.forEach((entry) => addItem(entry, depth + 1));
      return;
    }
    if (typeof item === "string") {
      const nested = item.trim();
      if (/^[\[{]/.test(nested)) {
        try { addItem(JSON.parse(nested), depth + 1); return; } catch (error) { /* keep as prose */ }
      }
      const insight = nested.replace(/^反思[：:]?/i, "").replace(/^[-*•\d.)]+\s*/, "").trim();
      if (insight) addItem({ insight }, depth + 1);
      return;
    }
    const entries = item.reflections || item.items || item.results || item.反思;
    if (Array.isArray(entries)) {
      entries.forEach((entry) => addItem(entry, depth + 1));
      return;
    }
    const rawInsight = item.insight ?? item.reflection ?? item.内容 ?? item.text ?? item.summary ?? item.message ?? "";
    if (!rawInsight) return;
    const insightText = String(rawInsight).trim();
    if (/^[\[{]/.test(insightText)) {
      try {
        addItem(JSON.parse(insightText), depth + 1);
        // It was a nested structured response. Even if its insight was
        // already seen while scanning another wrapper, do not also save the
        // serialized JSON itself as the human-facing reflection.
        return;
      } catch (error) { /* an incomplete nested response can still be useful prose */ }
    }
    const insight = insightText.replace(/^反思[：:]?/i, "").trim();
    if (!insight || seenInsights.has(insight)) return;
    seenInsights.add(insight);
    results.push({
      insight,
      theme: String(item.theme || item.主题 || "other").trim().slice(0, 40),
      confidence: ["low", "medium", "high"].includes(item.confidence) ? item.confidence : "medium",
      changedBelief: String(item.changedBelief || item.改变判断 || "").trim().slice(0, 300),
      effectOnGoal: String(item.effectOnGoal || item.目标影响 || "").trim().slice(0, 300),
      openQuestion: String(item.openQuestion || item.未解决问题 || "").trim().slice(0, 300),
      personalityTag: String(item.personalityTag || item.个性标签 || item.标签 || "").trim().slice(0, 80),
      behaviorHypothesis: String(item.behaviorHypothesis || item.hypothesis || item.行为倾向 || item.行为倾向假设 || "").trim().slice(0, 160),
      hypothesisDisposition: String(item.hypothesisDisposition || item.tendencyDisposition || item.倾向变化 || "").trim().slice(0, 40),
      goalProposal: item.goalProposal && typeof item.goalProposal === "object" ? item.goalProposal : null,
      sourceIndices: sourceValues(item),
    });
  };

  const tryJson = (candidate) => {
    try { addItem(JSON.parse(candidate)); return true; } catch (error) { return false; }
  };
  if (text) tryJson(text);
  // Find complete JSON arrays/objects even when a provider adds a preamble or
  // a short explanation around the response. This also handles nested objects.
  for (let start = 0; start < text.length; start += 1) {
    if (text[start] !== "[" && text[start] !== "{") continue;
    const stack = [];
    let quoted = false;
    let escaped = false;
    for (let index = start; index < text.length; index += 1) {
      const char = text[index];
      if (quoted) {
        if (escaped) escaped = false;
        else if (char === "\\") escaped = true;
        else if (char === '"') quoted = false;
        continue;
      }
      if (char === '"') { quoted = true; continue; }
      if (char === "[" || char === "{") stack.push(char);
      else if (char === "]" || char === "}") {
        const expected = char === "]" ? "[" : "{";
        if (stack.at(-1) !== expected) break;
        stack.pop();
        if (!stack.length) {
          tryJson(text.slice(start, index + 1));
          break;
        }
      }
    }
  }
  // A truncated JSON response often still contains one or more complete
  // insight strings. Preserve those instead of discarding the whole response.
  if (!results.length) {
    const insightPattern = /"(?:insight|reflection|内容|反思|summary|text)"\s*:\s*"((?:\\.|[^"\\])*)"/g;
    let match;
    while ((match = insightPattern.exec(text))) {
      let value = match[1];
      try { value = JSON.parse(`"${value}"`); } catch (error) { value = value.replace(/\\n/g, "\n").replace(/\\"/g, '"'); }
      addItem({ insight: value });
    }
  }
  // Finally accept ordinary Chinese prose, bullets, or multiple paragraphs.
  if (!results.length && text) {
    text.split(/\n+/).map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "").trim()).filter(Boolean).slice(0, 5).forEach((line) => addItem(line));
  }
  return results;
}

function dailyReflectionEligible(agent) {
  if (agent.alive === false || agent.lastReflectionDay >= state.day || agent.reflectionCallsToday >= MAX_REFLECTION_CALLS_PER_DAY) return false;
  if (!hasUsableModelConfig()) return false;
  return reflectionImportanceSinceLast(agent) >= MEMORY_REFLECTION_IMPORTANCE_THRESHOLD;
}

async function reflectOnAgentMemories(agent, { allowDaily = false } = {}) {
  const startIndex = Math.max(0, Number(agent.lastReflectionMemoryIndex) || 0);
  const hasNewMemories = (agent.memory || []).length > startIndex;
  const thresholdReached = reflectionImportanceSinceLast(agent) >= MEMORY_REFLECTION_IMPORTANCE_THRESHOLD;
  if (agent.alive === false || agent.reflectionCallsToday >= MAX_REFLECTION_CALLS_PER_DAY || !hasNewMemories || !thresholdReached || (allowDaily && !dailyReflectionEligible(agent))) return false;
  organizeAgentMemoryTopics(agent);
  const start = startIndex;
  const candidateIndices = agent.memory.map((_, index) => index).filter((index) => index >= start);
  const selectedIndices = candidateIndices.length <= MAX_REFLECTION_SOURCE_MEMORIES
    ? candidateIndices
    : candidateIndices.sort((left, right) => (Number(agent.memoryMeta[right]?.importance) || 0) - (Number(agent.memoryMeta[left]?.importance) || 0) || right - left)
      .slice(0, MAX_REFLECTION_SOURCE_MEMORIES)
      .sort((left, right) => left - right);
  const records = selectedIndices.map((index) => ({ index, description: agent.memory[index] }));
  let result;
  try {
    result = await callModelWithFailover([
      {
        role: "system",
        content: `你是${agent.name}的记忆整理器。请根据私有经历、主题摘要和既有反思，自由整理对自己有用的经验、猜测、感受、策略变化或未解决问题。反思不是命令，也不是新的目击事实；涉及他人时可以保留不确定性，但允许基于有限证据提出合理猜测，不必等到证据完美才开口。不要为了格式、引用或“必须有新结论”而保持沉默；即使只是一个小的认识变化、值得留意的模式或问题，也可以写下来。若能确定来源，可在JSON中填写sourceIndices（对应本次输入列表位置），无法确定时可以省略，系统会把它链接到本轮经历。若你认为经历显示出稳定但仍可能被新证据推翻的行为倾向，可以填写behaviorHypothesis；它只是暂定假设，不是固定人格、命令或未来行动规则。若新经历与旧倾向相反，可填写hypothesisDisposition为weaken或reject；不确定时也可以不填写。你也可以提出一个具体、可验证的goalProposal，目标必须有title和受支持的objective：explore_unknown（count）、collect_item（item/amount，item限food/coal/wood/stone）、craft_stone_tool或craft_fire；不要把愿望写成不可验证目标。优先使用自然中文，输出可以是JSON数组，也可以是简短的中文段落或要点；不要输出请求分析或拒答。JSON可使用字段insight、theme、confidence、changedBelief、effectOnGoal、openQuestion、behaviorHypothesis、personalityTag、hypothesisDisposition、sourceIndices、goalProposal，字段都可省略；一次输出一到五条均可。`,
      },
      {
        role: "user",
        content: JSON.stringify({
          身份: { 名字: agent.name, 特质: agent.trait },
          本轮新增长期记忆的重要性: reflectionImportanceSinceLast(agent),
          上次反思后新经历起始编号: start,
          私有经历记录: records.map((record, position) => ({ 序号: position, 原始编号: record.index, 内容: record.description })),
          近期主题摘要: (agent.topicMemories || []).map((topic) => ({主题: topic.label, 内容: topic.summary, 来源: topic.sourceMemoryIds})),
          既有反思: (agent.reflectionRecords || []).slice(-8),
        }),
      },
    ], 2048, agent);
  } catch (error) {
    throw markModelFailure(error, "反思模型请求");
  }
  let reflections = parseReflectionResponse(result.content)
    .map((item) => ({
      ...item,
      // Models often cite the visible list position (0,1,2...) rather than the
      // internal absolute memory index. Accept either form, but only when it
      // resolves to an actual record supplied in this request.
      sourceIndices: [...new Set(item.sourceIndices.flatMap((index) => {
        const absolute = records.some((record) => record.index === index) ? [index] : [];
        const local = records[index]?.index != null ? [records[index].index] : [];
        return [...absolute, ...local];
      }))],
    }))
    .filter((item) => item.insight.length <= MAX_REFLECTION_INSIGHT_LENGTH);
  // Provenance is desirable, but a model's inability to emit the citation
  // syntax must not erase a useful reflection. When the insight is otherwise
  // valid, attach up to three of the most important records from this request
  // and mark the link as inferred for the UI.
  reflections = reflections.map((item) => {
    if (item.sourceIndices.length) return { ...item, sourceValidation: "explicit" };
    const inferred = [...records]
      .sort((left, right) => Number(agent.memoryMeta[right.index]?.importance || 0) - Number(agent.memoryMeta[left.index]?.importance || 0) || right.index - left.index)
      .slice(0, Math.min(3, records.length))
      .map((record) => record.index)
      .sort((left, right) => left - right);
    return { ...item, sourceIndices: inferred, sourceValidation: inferred.length ? "inferred" : "none" };
  }).filter((item) => item.sourceIndices.length);
  const previousInsights = new Set((agent.reflectionRecords || []).map((item) => item.insight).filter(Boolean));
  const uniqueReflections = reflections.filter((item) => !previousInsights.has(item.insight));
  if (!uniqueReflections.length) {
    addEvent(`${agent.name} 本轮没有新增反思`, "模型已响应，但内容为空、无法从本轮经历归纳，或与已有反思重复；原始经历仍被保留。", `第 ${state.day} 日`);
    return false;
  }
  uniqueReflections.forEach(({ insight, sourceIndices, sourceValidation, theme, confidence, changedBelief, effectOnGoal, openQuestion, personalityTag, behaviorHypothesis, hypothesisDisposition, goalProposal }) => {
    const text = `反思：${insight}`;
    appendMemory(agent, text);
    const meta = agent.memoryMeta.at(-1);
    meta.type = "reflection";
    meta.importance = 8;
    meta.importanceSource = "rule";
    meta.importanceReason = `反思条目（${confidence}，来源${sourceValidation === "explicit" ? "明确引用" : "系统推定"}）`;
    meta.sourceMemoryIds = sourceIndices.map((index) => agent.memoryMeta[index]?.id).filter(Boolean);
    const themeKey = Object.prototype.hasOwnProperty.call(MEMORY_THEME_LABELS, theme)
      ? theme
      : Object.keys(MEMORY_THEME_LABELS).find((key) => MEMORY_THEME_LABELS[key] === theme) || "other";
    meta.themes = [themeKey];
    agent.reflectionRecords.push({
      id: meta.id,
      insight,
      theme: meta.themes[0] || "other",
      confidence,
      changedBelief,
      effectOnGoal,
      openQuestion,
      personalityTag,
      behaviorHypothesis,
      hypothesisDisposition,
      sourceMemoryIds: meta.sourceMemoryIds,
      sourceValidation,
      createdDay: state.day,
    });
    updatePersonalityProfile(agent, agent.reflectionRecords.at(-1));
    if (goalProposal) addAgentGoal(agent, goalProposal, meta.sourceMemoryIds);
  });
  agent.lastReflectionMemoryIndex = agent.memory.length;
  agent.lastReflectionDay = state.day;
  agent.reflectionCallsToday += 1;
  addEvent(`${agent.name} 形成反思`, uniqueReflections.map((item) => item.insight).join("；"), `第 ${state.day} 日`);
  return true;
}

async function reflectOnEligibleAgents(agents, revision) {
  agents.forEach((agent) => organizeAgentMemoryTopics(agent));
  const eligible = agents.filter((agent) => agent.alive !== false && dailyReflectionEligible(agent));
  const results = await Promise.allSettled(eligible.map((agent) => reflectOnAgentMemories(agent, { allowDaily: true })));
  if (revision !== state.worldRevision) return;
  results.forEach((result, index) => {
    if (result.status === "rejected") {
      const agent = eligible[index];
      const reason = result.reason?.message || "反思输出格式不合规";
      addEvent(`${agent.name} 本轮未能完成反思`, `${result.reason?.modelFailure ? `模型请求失败：${reason}。` : `模型已响应，但反思内容未通过来源校验：${reason}。`}原始经历仍被保留，系统将在后续轮次重试。`, `第 ${state.day} 日`);
    }
  });
  // Reflection is ancillary memory maintenance. A failed reflection must not
  // pause or roll back an otherwise successful simulation day; the original
  // experiences remain intact and the next day can retry it.
}

async function reviewPendingMemoryImportance(agents, revision) {
  const eligible = agents.filter((agent) => agent.alive !== false && agent.memoryMeta?.some((meta) => meta.importanceSource === "pending"));
  if (!eligible.length) return;
  const allAgents = agents.filter((agent) => agent.alive !== false);
  const start = state.memoryImportanceReviewCursor % allAgents.length;
  const ordered = [...allAgents.slice(start), ...allAgents.slice(0, start)];
  const selected = ordered.filter((agent) => eligible.includes(agent)).slice(0, MAX_IMPORTANCE_REVIEW_AGENTS_PER_DAY);
  state.memoryImportanceReviewCursor = (start + Math.max(1, selected.length)) % allAgents.length;
  const results = await Promise.allSettled(selected.map((agent) => reviewAgentMemoryImportance(agent)));
  if (revision !== state.worldRevision) return;
  const reviewed = results.filter((result) => result.status === "fulfilled" && result.value).length;
  if (reviewed) addEvent("记忆重要性已复核", `${reviewed}名原灵完成了新经历的批量重要性评估。`, `第 ${state.day} 日`);
  results.forEach((result, index) => {
    if (result.status === "rejected" && !result.reason?.modelFailure) {
      addEvent(`${selected[index].name} 重要性复核未采用`, "模型返回内容无法解析；原有规则分数和原始记忆均保留，后续会重新复核。", `第 ${state.day} 日`);
    }
  });
  const failed = results.find((result) => result.status === "rejected" && result.reason?.modelFailure);
  if (failed) throw failed.reason;
}

function rememberTerrain(agent, x, y, terrain, source = "探索") {
  if (!agent.knownTerrain || typeof agent.knownTerrain !== "object") agent.knownTerrain = {};
  agent.knownTerrain[`${x},${y}`] = { terrain, day: state.day, source };
}

function discoverLocal(agent, { countExploration = false } = {}) {
  if (!state.map[agent.y]?.[agent.x]) return [];
  const visible = [];
  [[0, 0, "当前位置"], [0, -1, "北"], [1, 0, "东"], [0, 1, "南"], [-1, 0, "西"]].forEach(([dx, dy, direction]) => {
    const x = agent.x + dx;
    const y = agent.y + dy;
    const terrain = state.map[y]?.[x];
    if (!terrain) return;
    const coordinate = `${x},${y}`;
    const wasKnown = Boolean(agent.knownTerrain?.[coordinate]);
    rememberTerrain(agent, x, y, terrain, `视野·${direction}`);
    if (!wasKnown && state.day > 0 && ["water", "coal", "shrub", "forest", "mountain", "desert"].includes(terrain)) {
      addEvent(`${agent.name} 发现${terrainLabels[terrain]}`, `${agent.name}首次确认了坐标（${x},${y}）的${terrainLabels[terrain]}。`, `第 ${state.day} 日`);
    }
    if (countExploration && !wasKnown) recordGoalProgress(agent, "explore_unknown");
    const visibleBeast = beastAt(x, y);
    const dropped = dropInfoAt(x, y);
    const visibleFootprints = footprintsAt(x, y).map((footprint) => ({
      主人: footprint.name,
      主人ID: footprint.agentId,
      方向: MOVE_DIRECTION_LABELS[footprint.direction] || "未知方向",
      从哪里来: [footprint.fromX, footprint.fromY],
      足迹日期: footprint.day,
      距今天数: state.day - footprint.day,
    }));
    visible.push({ direction, x, y, terrain: terrainLabels[terrain] || terrain, type: terrain,
      灌木状态: terrain === "shrub" ? `${SHRUB_STAGE_LABELS[shrubStageAt(x, y)]}（距恢复成熟${shrubDaysUntilRipe(x, y)}天）` : undefined,
      野兽: visibleBeast ? { 生命值: visibleBeast.health, 最高生命值: visibleBeast.maxHealth, 攻击力: visibleBeast.attack } : undefined,
      威胁提示: visibleBeast ? "野兽在此格；若行动结算时仍同格，野兽会主动攻击" : visibleFootprints.length ? "这里有仍有效的原灵脚印；野兽可能沿脚印追踪" : undefined,
      足迹: visibleFootprints,
      掉落物: dropped || undefined,
      原灵: state.agents.filter((other) => other.id !== agent.id && other.alive !== false && other.x === x && other.y === y).map((other) => ({ id: other.id, 名字: other.name })) });
  });
  return visible;
}

function dropInfoAt(x, y) {
  const dropped = state.droppedItems?.[`${x},${y}`];
  if (!dropped) return null;
  const items = Object.fromEntries(Object.entries(dropped)
    .filter(([key, value]) => !key.startsWith("_") && Number(value) > 0)
    .map(([key, value]) => [key, Number(value)]));
  const total = Object.values(items).reduce((sum, value) => sum + value, 0);
  if (!total) return null;
  const pickerId = dropped._claimedBy || dropped._reservedPicker || null;
  const picker = state.agents?.find((candidate) => candidate.id === pickerId);
  return {
    剩余物品: items,
    剩余食物: items.food || 0,
    剩余总数: total,
    已由原灵拾取: picker ? { id: picker.id, 名字: picker.name } : null,
    拾取说明: dropped._reservedPicker && !dropped._claimedBy
      ? "本轮多人同时选择拾取，系统已任选一名原灵负责分配"
      : dropped._claimedBy
        ? "已由该原灵先行拾取，剩余物品仍由该原灵继续拾取"
        : "尚未有人先行拾取",
  };
}

function beastCooperationGuidance(agent) {
  const visibleBeast = (state.beasts || []).find((beast) => beast.alive !== false
    && Math.abs(beast.x - agent.x) + Math.abs(beast.y - agent.y) <= 1);
  if (!visibleBeast) return "当前没有看到同格或相邻野兽。";
  const sameTile = visibleBeast.x === agent.x && visibleBeast.y === agent.y;
  const partners = livingNeighbors(agent);
  if (sameTile) {
    if (partners.length) return `野兽情况：野兽就在你当前格，${partners.map((partner) => partner.name).join("、")}在相邻或同格。你可以选择dialogue=true、hunt、fight_fire或其他行动；若你和相邻原灵都在同一轮实际选择hunt或fight_fire，双方会共同降低风险。相邻原灵若要参战，需要先移动到（${visibleBeast.x},${visibleBeast.y}）再选择hunt或fight_fire。`;
    return "野兽情况：野兽就在你当前格。你可以选择dialogue=true、hunt、fight_fire、移动或其他行动；不同选择会产生相应的战斗、移动或对话结果。";
  }
  const dx = visibleBeast.x - agent.x;
  const dy = visibleBeast.y - agent.y;
  const move = dx > 0 ? "E" : dx < 0 ? "W" : dy > 0 ? "S" : "N";
  return `野兽在${move}方向相邻格（${visibleBeast.x},${visibleBeast.y}）。若选择合作，actions可以先写"${move}"移动到野兽格，再写{\"action\":\"hunt\"}或{\"action\":\"fight_fire\"}；只有同一轮实际到达并攻击才会计入合作人数。若选择dialogue=true，则本轮不会同时执行普通行动。`;
}

function followOpportunity(agent) {
  const candidates = livingNeighbors(agent);
  if (!candidates.length) return "当前没有相邻或同格原灵，暂时没有可建立的跟随关系。跟随是自愿选项，不是攻击或其他行动的前置条件。";
  const n = followCount(agent);
  const costReduction = Math.round((1 - followCostMultiplier(agent)) * 100);
  return `当前可跟随对象：${candidates.map((other) => `${other.name}（${other.id}）`).join("、")}。你可以自行选择follow并把target设为对象id；跟随链每增加1名跟随者，链内成员体力、饱食度和水分消耗减少10%（最多50%），生命上限提高10%，所有攻击伤害提高20点。你当前链内跟随人数为${n}，已获得消耗减少${costReduction}%、生命上限提高${n * 10}%、攻击伤害提高${n * 20}点。跟随不会自动发生，也不是hunt、fight_fire或attack的前置条件；你可以直接战斗，也可以先跟随再行动，选择权完全属于你。`;
}

function privateKnownTerrain(agent) {
  return Object.entries(agent.knownTerrain || {}).map(([coordinate, item]) => {
    const [x, y] = coordinate.split(",").map(Number);
    return {
      坐标: coordinate.split(",").map(Number),
      地形: terrainLabels[item.terrain] || item.terrain,
      灌木状态: item.terrain === "shrub" ? `${SHRUB_STAGE_LABELS[shrubStageAt(x, y)]}（距恢复成熟${shrubDaysUntilRipe(x, y)}天）` : undefined,
      来源: item.source,
    };
  });
}

function visibleDroppedItems(agent) {
  return Object.entries(state.droppedItems || {})
    .map(([coordinate, items]) => {
      const [x, y] = coordinate.split(",").map(Number);
      return { x, y, distance: Math.abs(x - agent.x) + Math.abs(y - agent.y), ...dropInfoAt(x, y) };
    })
    .filter((item) => item.distance <= 1 && item.剩余总数 > 0);
}

function nearestKnownTerrain(agent, types, { requireRipe = false } = {}) {
  return Object.entries(agent.knownTerrain || {})
    .map(([coordinate, item]) => {
      const [x, y] = coordinate.split(",").map(Number);
      return { x, y, type: item.terrain, distance: Math.abs(x - agent.x) + Math.abs(y - agent.y) };
    })
    .filter((item) => types.includes(item.type) && (!requireRipe || item.type !== "shrub" || isRipeShrub(item.x, item.y)))
    .sort((a, b) => a.distance - b.distance)[0] || null;
}

// Food searching prefers a shrub that is ripe right now; a picked or growing
// shrub stays as a fallback landmark so the agent can still return to it.
function nearestKnownRipeFood(agent) {
  return nearestKnownTerrain(agent, ["shrub"], { requireRipe: true });
}

function isRipeShrub(x, y) {
  return state.map[y]?.[x] === "shrub" && shrubStageAt(x, y) === "ripe";
}

function movesToward(agent, target, maxMoves = MAX_ACTIONS_PER_DAY) {
  if (!target) return [];
  const moves = [];
  let x = agent.x;
  let y = agent.y;
  while (moves.length < maxMoves && (x !== target.x || y !== target.y)) {
    if (x !== target.x) { const direction = target.x > x ? "E" : "W"; moves.push(direction); x += target.x > x ? 1 : -1; }
    else { const direction = target.y > y ? "S" : "N"; moves.push(direction); y += target.y > y ? 1 : -1; }
  }
  return moves;
}

function survivalDamageFor(level) {
  if (level <= 0) return 35;
  if (level <= SURVIVAL_CRITICAL_LEVEL) return 24;
  if (level < SURVIVAL_URGENT_LEVEL) return 10;
  return 0;
}

function survivalOverride(agent, proposedDecision) {
  // Social survival strategies remain the model's choice, even when risky.
  const foodOnHand = (agent.inventory?.food || 0) > 0;
  const terrain = state.map[agent.y]?.[agent.x];
  const currentTerrainType = terrain;
  const needMultiplier = followCostMultiplier(agent);
  const projectedHunger = Math.max(0, agent.hunger - 8 * needMultiplier);
  const projectedHydration = Math.max(0, agent.hydration - (terrain === "desert" ? 30 : 11) * needMultiplier);
  const hungerDamage = survivalDamageFor(projectedHunger);
  const hydrationDamage = survivalDamageFor(projectedHydration);
  const knownFood = nearestKnownRipeFood(agent);
  const knownWater = nearestKnownTerrain(agent, ["water"]);
  const imminentHungerDeath = agent.health > 0 && hungerDamage >= agent.health;
  const imminentHydrationDeath = agent.health > 0 && hydrationDamage >= agent.health;
  const hasSocialContext = livingNeighbors(agent).length || directFollowers(agent).length || agent.followingId || Object.hasOwn(agent.knownAgents || {}, proposedDecision.target || "");
  if (!imminentHungerDeath && !imminentHydrationDeath && hasSocialContext && [...SOCIAL_ACTIONS, ...FOLLOW_ACTIONS].includes(proposedDecision.action)) return proposedDecision;
  const hungerUrgent = projectedHunger < SURVIVAL_URGENT_LEVEL;
  const hydrationUrgent = projectedHydration < SURVIVAL_URGENT_LEVEL;
  if (imminentHungerDeath || imminentHydrationDeath) {
    const priority = imminentHungerDeath && !imminentHydrationDeath ? "hunger" : imminentHydrationDeath && !imminentHungerDeath ? "hydration" : (hungerDamage >= hydrationDamage ? "hunger" : "hydration");
    if (priority === "hunger") {
      if (foodOnHand) return { ...proposedDecision, thought: `生命只剩${agent.health}%，明天的饥饿伤害将让我死亡，我必须立刻进食。`, moves: [], action: "eat", say: null, target: "" };
      if (isRipeShrub(agent.x, agent.y)) return { ...proposedDecision, thought: `生命只剩${agent.health}%，饥饿伤害足以致死，我必须立即采集眼前成熟灌木。`, moves: [], action: "forage", say: null, target: "" };
      if (knownFood) return { ...proposedDecision, thought: `生命只剩${agent.health}%，我记得（${knownFood.x},${knownFood.y}）有成熟灌木，必须马上赶去。`, moves: movesToward(agent, knownFood, MAX_ACTIONS_PER_DAY - 1), action: "forage", say: null, target: "" };
    }
    if (priority === "hydration") {
      if (currentTerrainType === "water") return { ...proposedDecision, thought: `生命只剩${agent.health}%，明天的脱水伤害将让我死亡，我必须立刻饮水。`, moves: [], action: "drink", say: null, target: "" };
      if (knownWater) return { ...proposedDecision, thought: `生命只剩${agent.health}%，我记得（${knownWater.x},${knownWater.y}）有水源，必须马上赶去。`, moves: movesToward(agent, knownWater, MAX_ACTIONS_PER_DAY - 1), action: "drink", say: null, target: "" };
    }
    return { ...proposedDecision, thought: `生命只剩${agent.health}%，生存伤害将导致死亡，我必须探索资源。`, moves: survivalExplorationMoves(agent), action: "explore", say: null, target: "" };
  }
  if (!hungerUrgent && !hydrationUrgent) {
    return proposedDecision;
  }

  const priority = hungerDamage > hydrationDamage ? "hunger" : hydrationDamage > hungerDamage ? "hydration" : (projectedHunger <= projectedHydration ? "hunger" : "hydration");

  if (priority === "hunger") {
    if (foodOnHand) return { ...proposedDecision, thought: `生命值是底线。我的饱食度只剩${agent.hunger}%，必须立刻吃掉背包中的食物。`, moves: [], action: "eat", say: null, target: "" };
    if (isRipeShrub(agent.x, agent.y)) return { ...proposedDecision, thought: `饥饿已经威胁生命。我必须立即采集眼前成熟灌木的野果。`, moves: [], action: "forage", say: null, target: "" };
    if (knownFood) return { ...proposedDecision, thought: `生命值是底线。我的饱食度只剩${agent.hunger}%，先前记得（${knownFood.x},${knownFood.y}）有成熟灌木，我必须优先赶去寻找食物。`, moves: movesToward(agent, knownFood, MAX_ACTIONS_PER_DAY - 1), action: "forage", say: null, target: "" };
  }
  if (priority === "hydration") {
    if (currentTerrainType === "water") return { ...proposedDecision, thought: `脱水已经威胁生命。我必须立即饮用脚下的水。`, moves: [], action: "drink", say: null, target: "" };
    if (knownWater) return { ...proposedDecision, thought: `生命值是底线。我的水分只剩${agent.hydration}%，我记得（${knownWater.x},${knownWater.y}）有水源，必须优先赶过去。`, moves: movesToward(agent, knownWater, MAX_ACTIONS_PER_DAY - 1), action: "drink", say: null, target: "" };
  }
  return { ...proposedDecision, thought: `我的生命正被${priority === "hunger" ? "饥饿" : "脱水"}威胁，但没有已知${priority === "hunger" ? "食物点" : "水源"}。我必须探索未知地块寻找${priority === "hunger" ? "食物" : "水源"}。`, moves: survivalExplorationMoves(agent), action: "explore", say: null, target: "" };
}

function survivalExplorationMoves(agent) {
  const candidates = ["N", "E", "S", "W"].map((move, index) => {
    const [dx, dy] = directions[move];
    const x = agent.x + dx;
    const y = agent.y + dy;
    const unknown = [[0, 0], [0, -1], [1, 0], [0, 1], [-1, 0]].filter(([offsetX, offsetY]) => {
      const nextX = x + offsetX;
      const nextY = y + offsetY;
      return nextX >= 0 && nextX < MAP_COLS && nextY >= 0 && nextY < MAP_ROWS && !agent.knownTerrain?.[`${nextX},${nextY}`];
    }).length;
    return { move, x, y, unknown, order: (index + state.day) % 4 };
  }).filter(({ x, y }) => x >= 0 && x < MAP_COLS && y >= 0 && y < MAP_ROWS);
  candidates.sort((a, b) => b.unknown - a.unknown || a.order - b.order);
  return candidates.length ? [candidates[0].move] : [];
}

function enforceDecision(agent, proposedDecision) {
  const decision = survivalOverride(agent, proposedDecision);
  return decision !== proposedDecision && Array.isArray(decision.actions) ? { ...decision, actions: [] } : decision;
}

function isWellSupplied(agent) {
  return agent.alive !== false
    && agent.hunger >= 60
    && agent.hydration >= 60
    && agent.stamina >= 60
    && agent.health >= 60
    && !agent.combatWith;
}

function curiosityGuidance(agent) {
  const dialogueHint = "与相邻原灵交流是零成本机会，不占行动次数、体力、饱食度或水分；可以先询问资源、野兽或合作意愿";
  if (agent.curiosity >= 80) return `求知欲很强：你对尚未确认的地点和知识明显好奇，可以主动探索，也可以${dialogueHint}。`;
  if (agent.curiosity >= 55) return `求知欲正在积累：附近未知地点值得留意；${dialogueHint}，是否发起仍由你决定。`;
  return `求知欲较低：你可以优先处理眼前生存、资源或关系；${dialogueHint}，也仍可自由探索。`;
}

function dropInventory(agent) {
  const items = Object.fromEntries(Object.entries(agent.inventory || {}).filter(([key, value]) => key !== "fire" && value > 0));
  if (Object.keys(items).length) {
    const coordinate = `${agent.x},${agent.y}`;
    const existing = state.droppedItems[coordinate] || {};
    Object.entries(items).forEach(([key, value]) => { existing[key] = (existing[key] || 0) + value; });
    state.droppedItems[coordinate] = existing;
  }
  agent.inventory = { coal: 0, food: 0, wood: 0, stone: 0, fire: 0 };
}

function addDroppedItem(x, y, key, amount) {
  if (!amount || amount <= 0) return;
  const coordinate = `${x},${y}`;
  const existing = state.droppedItems[coordinate] || {};
  existing[key] = (existing[key] || 0) + amount;
  state.droppedItems[coordinate] = existing;
}

function beastDamageFor(hunters) {
  return Math.max(0, BEAST_DAMAGE_BASE - BEAST_DAMAGE_PER_HUNTER * hunters);
}

function fireBeastDropFor(beast, participants) {
  const health = Math.max(1, Number(beast?.maxHealth || beast?.health || LEGACY_BEAST_HEALTH));
  const center = health * FIRE_DROP_HEALTH_FACTOR + Math.max(0, Number(participants) || 0) * 1.5;
  const min = Math.min(MAX_BEAST_MEAT_DROP, Math.max(1, Math.round(center * (1 - FIRE_DROP_RANGE))));
  const max = Math.min(MAX_BEAST_MEAT_DROP, Math.max(min, Math.round(center * (1 + FIRE_DROP_RANGE))));
  return min + Math.floor(Math.random() * (max - min + 1));
}

function beastDropFor(beastOrHunters, huntersOrFire = false) {
  // Keep the old numeric signature for migrated encounters and saved tests.
  if (typeof beastOrHunters === "number") {
    const hunters = beastOrHunters;
    const fireUsed = Boolean(huntersOrFire);
    return Math.min(MAX_BEAST_MEAT_DROP, (fireUsed ? FIRE_BEAST_BASE_DROP : BEAST_BASE_DROP)
      + (fireUsed ? FIRE_BEAST_DROP_PER_HUNTER : BEAST_DROP_PER_HUNTER) * hunters);
  }
  return fireBeastDropFor(beastOrHunters, huntersOrFire);
}

function rememberCombatWitnesses(attacker, target, text) {
  combatWitnesses(attacker, target).forEach((witness) => appendMemory(witness, `第${state.day}日我目睹${text}`));
}

function killAgent(agent, status = "已死亡", { killer = null } = {}) {
  if (agent.alive === false) return;
  const witnesses = livingNeighbors(agent);
  agent.alive = false;
  agent.health = 0;
  agent.deathReason = status;
  agent.status = status;
  let lootDetail = "";
  if (killer && killer.alive !== false) {
    const loot = takeInventoryFrom(agent, killer);
    const taken = lootText(loot);
    recordSocialStat("kills");
    appendMemory(killer, `第${state.day}日我杀死了${agent.name}，${taken ? `夺走了${taken}` : "它身上什么也没有"}`);
    witnesses.filter((witness) => witness.id !== killer.id).forEach((witness) => adjustRelation(witness, killer, { fear: 20, trust: -15 }, `杀死了${agent.name}`));
    lootDetail = taken ? `${killer.name}夺走了${taken}。` : "";
  }
  dropInventory(agent);
  agent.followingId = null;
  directFollowers(agent).forEach((follower) => { follower.followingId = null; follower.status = "跟随对象已死亡，关系结束"; });
  state.agents.filter((other) => other.combatWith === agent.id).forEach((other) => { other.combatWith = null; });
  Object.keys(state.combats).forEach((key) => { if (key.split("|").includes(agent.id)) delete state.combats[key]; });
  witnesses.filter((witness) => witness.id !== killer?.id).forEach((witness) => appendMemory(witness, `第${state.day}日我目睹${agent.name}在（${agent.x},${agent.y}）死亡`));
  addEvent(`${agent.name} 已死亡`, `死亡原因：${status}。${lootDetail}${agent.name}${lootDetail ? "剩余" : ""}携带的物品掉落在（${agent.x},${agent.y}）。`, `第 ${state.day} 日`);
}

function pickupDropped(agent, { force = false } = {}) {
  const coordinate = `${agent.x},${agent.y}`;
  const dropped = state.droppedItems[coordinate];
  if (!dropped) return;
  const manualOnly = dropped._exclusivePicker === true;
  if (manualOnly && !force) return;
  const reservedPicker = dropped._reservedPicker || null;
  if (manualOnly && reservedPicker && reservedPicker !== agent.id) {
    const picker = state.agents.find((candidate) => candidate.id === reservedPicker);
    const remaining = dropInfoAt(agent.x, agent.y);
    agent.status = `本轮拾取由${picker?.name || "其他原灵"}负责分配`;
    appendMemory(agent, `第${state.day}日同轮多人选择拾取（${coordinate}）的掉落物，系统任选${picker?.name || "其他原灵"}作为分配者；当前剩余食物${remaining?.剩余食物 || 0}份`);
    addEvent(`${agent.name} 未能拾取掉落`, `同一轮有多人选择拾取，系统由${picker?.name || "其他原灵"}负责分配；${agent.name}已知道当前原地剩余食物${remaining?.剩余食物 || 0}份。`, `第 ${state.day} 日`);
    return;
  }
  if (manualOnly && dropped._claimedBy && dropped._claimedBy !== agent.id) {
    const picker = state.agents.find((candidate) => candidate.id === dropped._claimedBy);
    const remaining = dropInfoAt(agent.x, agent.y);
    agent.status = "掉落食物已被其他原灵先行占有";
    appendMemory(agent, `第${state.day}日发现（${coordinate}）剩余食物${remaining?.剩余食物 || 0}份，已由${picker?.name || "其他原灵"}先行拾取`);
    addEvent(`${agent.name} 未能拾取野兽掉落`, `这里的野兽掉落物已由${picker?.name || "其他原灵"}先行拾取；${agent.name}知道原地还剩${remaining?.剩余食物 || 0}份食物。`, `第 ${state.day} 日`);
    return;
  }
  let pickedTotal = 0;
  Object.entries(dropped).filter(([key, value]) => !key.startsWith("_") && Number(value) > 0).forEach(([key, value]) => {
    const picked = addItem(agent, key, value);
    dropped[key] -= picked;
    pickedTotal += picked;
  });
  if (manualOnly && pickedTotal > 0) {
    dropped._claimedBy = agent.id;
    dropped._claimedByName = agent.name;
    delete dropped._reservedPicker;
  }
  const remainingBeforeDelete = dropInfoAt(agent.x, agent.y);
  const remainingText = remainingBeforeDelete
    ? Object.entries(remainingBeforeDelete.剩余物品).map(([key, value]) => `${ITEM_LABELS[key] || key}${value}份`).join("、")
    : "";
  Object.keys(dropped).forEach((key) => { if (dropped[key] <= 0) delete dropped[key]; });
  if (!Object.keys(dropped).some((key) => !key.startsWith("_"))) delete state.droppedItems[coordinate];
  agent.status = pickedTotal ? "拾取了掉落物" : "背包已满，无法拾取掉落物";
  const notified = state.agents.filter((other) => other.alive !== false && other.x === agent.x && other.y === agent.y && other.id !== agent.id);
  notified.forEach((other) => {
    appendMemory(other, pickedTotal
      ? `第${state.day}日${agent.name}拾取了（${coordinate}）的掉落物；原地剩余${remainingText || "0份"}`
      : `第${state.day}日${agent.name}尝试拾取（${coordinate}）的掉落物但背包已满；原地仍剩余${remainingText || "未知"}`);
    other.status = pickedTotal ? `已知${agent.name}拾取掉落物，原地剩余${remainingText || "0份"}` : other.status;
  });
  addEvent(pickedTotal ? `${agent.name} 拾取掉落物` : `${agent.name} 未能拾取掉落物`, pickedTotal
    ? `${agent.name}在（${agent.x},${agent.y}）拾取了${pickedTotal}份物品${remainingText ? `；原地仍有${remainingText}，由${agent.name}继续负责拾取` : ""}。${notified.length ? `同格原灵已知道由${agent.name}拾取。` : ""}`
    : `${agent.name}在（${agent.x},${agent.y}）发现遗留物品，但背包已满，物品仍留在原地。`, `第 ${state.day} 日`);
}

function consumeFood(agent) {
  if ((agent.inventory?.food || 0) <= 0) return false;
  const before = agent.hunger;
  agent.inventory.food -= 1;
  agent.hunger = Math.min(100, agent.hunger + 36);
  agent.stamina = Math.min(100, agent.stamina + NOURISHMENT_STAMINA_GAIN);
  agent.status = "进食恢复";
  addEvent(`${agent.name} 进食`, `${agent.name}消耗1份食物，饱食度从${before}%恢复到${agent.hunger}%。`, `第 ${state.day} 日`);
  return true;
}

function resolveRest(agent) {
  const nourishment = Math.min(agent.hunger, agent.hydration);
  const gain = nourishment >= WELL_FED_LEVEL ? REST_STAMINA_GAIN_WELL_FED : nourishment >= SURVIVAL_URGENT_LEVEL ? REST_STAMINA_GAIN_FED : 0;
  const multiplier = followCostMultiplier(agent);
  agent.hunger = Math.max(0, agent.hunger - REST_HUNGER_COST * multiplier);
  agent.hydration = Math.max(0, agent.hydration - REST_HYDRATION_COST * multiplier);
  agent.stamina = Math.min(100, agent.stamina + gain);
  agent.status = gain ? `休息恢复${gain}点体力` : "饥渴之下休息无法恢复体力";
}

function resolveTile(agent, action = "observe") {
  ensureAgentData(agent);
  if (action === "rest") resolveRest(agent);
  const terrain = state.map[agent.y]?.[agent.x];
  if (action === "hunt") agent.status = beastAt(agent.x, agent.y) ? "准备攻击野兽" : "在当前地形搜寻野兽";
  const droppedBeforePickup = Boolean(state.droppedItems[`${agent.x},${agent.y}`]);
  if (action === "pickup") pickupDropped(agent, { force: true });
  if (action === "pickup" && !droppedBeforePickup) {
    agent.status = "眼前没有可拾取的掉落物";
  }
  if (terrain === "water" && action === "drink") {
    const before = agent.hydration;
    agent.hydration = Math.min(100, agent.hydration + 62);
    agent.stamina = Math.min(100, agent.stamina + NOURISHMENT_STAMINA_GAIN);
    agent.status = "饮水恢复";
    learnFact(agent, "水源位置需要探索确认");
    appendMemory(agent, `第${state.day}日确认水源坐标（${agent.x},${agent.y}）`);
    addEvent(`${agent.name} 喝水`, `${agent.name}在（${agent.x},${agent.y}）饮水，水分从${before}%恢复到${agent.hydration}%。`, `第 ${state.day} 日`);
  }
  if (action === "eat" && !consumeFood(agent)) {
    agent.status = "背包没有食物，未能进食";
    addEvent(`${agent.name} 未能进食`, "背包中没有可食用的食物。", `第 ${state.day} 日`);
  }
  if (action === "forage") {
    if (terrain !== "shrub") {
      agent.status = "脚下没有灌木，未采到野果";
      addEvent(`${agent.name} 未能采集野果`, `行动结算时位于（${coordLabel(agent.x, agent.y)}），这里不是灌木。`, `第 ${state.day} 日`);
    } else {
      const stage = shrubStageAt(agent.x, agent.y);
      const added = stage === "ripe" ? addItem(agent, "food", 1) : 0;
      if (stage !== "ripe") {
        agent.status = `灌木${SHRUB_STAGE_LABELS[stage]}，未采到野果`;
        appendMemory(agent, `第${state.day}日（${coordLabel(agent.x, agent.y)}）的灌木处于${SHRUB_STAGE_LABELS[stage]}状态，摘不到野果；它会在采摘后第${SHRUB_REGROW_DAYS}天恢复成熟`);
        addEvent(`${agent.name} 未能采集野果`, `（${coordLabel(agent.x, agent.y)}）的灌木正在恢复，当前为${SHRUB_STAGE_LABELS[stage]}，还需${shrubDaysUntilRipe(agent.x, agent.y)}天恢复成熟。`, `第 ${state.day} 日`);
      } else if (!added) {
        agent.status = "背包已满，未采到野果";
        addEvent(`${agent.name} 未能采集野果`, "背包已满，灌木和野果仍留在原地，灌木保持成熟。", `第 ${state.day} 日`);
      } else {
        recordGoalProgress(agent, "collect_item", "food", added);
        learnFact(agent, "灌木可以采集野果，野果可能有毒");
        markShrubPicked(agent.x, agent.y);
        appendMemory(agent, `第${state.day}日在（${coordLabel(agent.x, agent.y)}）采下野果，该灌木进入采摘后状态，将在第${state.day + SHRUB_REGROW_DAYS}天恢复成熟`);
        if (Math.random() < 0.18) {
          const poisonDamage = POISON_DAMAGE_MIN + Math.floor(Math.random() * (POISON_DAMAGE_MAX - POISON_DAMAGE_MIN + 1));
          const actualDamage = Math.min(POISON_DAMAGE_MAX, poisonDamage, Math.max(0, agent.health - 1));
          agent.health = Math.max(1, agent.health - actualDamage);
          agent.status = `野果中毒，生命-${actualDamage}`;
          addEvent(`${agent.name} 误食有毒野果`, `野果已进入背包，${agent.name}中毒并损失${actualDamage}点生命（单次中毒最多损失${POISON_DAMAGE_MAX}点，不能直接致死）；该灌木${SHRUB_REGROW_DAYS}天后恢复成熟。`, `第 ${state.day} 日`);
        } else {
          agent.status = "采集野果，食物 +1";
          addEvent(`${agent.name} 采集到野果`, `野果已进入背包，食物数量为${agent.inventory.food}；该灌木进入采摘后状态，${SHRUB_REGROW_DAYS}天后恢复成熟。`, `第 ${state.day} 日`);
        }
      }
    }
  }
  if (terrain === "forest" && action === "chop") {
    const yieldAmount = agent.stoneTool ? STONE_TOOL_YIELD : 1;
    const added = addItem(agent, "wood", yieldAmount);
    learnFact(agent, "森林可以砍伐获得木材");
    agent.status = added ? `砍伐获得木材 +${added}` : "背包已满，无法携带木材";
    if (added) { recordGoalProgress(agent, "collect_item", "wood", added); addEvent(`${agent.name} 发现木材`, `${agent.name}在森林砍伐获得木材${added}份${agent.stoneTool ? "（石制工具加成）" : ""}，当前携带${agent.inventory.wood}份。`, `第 ${state.day} 日`); }
  }
  if (terrain === "mountain" && action === "mine") {
    const added = addItem(agent, "stone", 1);
    learnFact(agent, "山地可以采集石料");
    agent.status = added ? "采集石料" : "背包已满，无法携带石料";
    if (added) { recordGoalProgress(agent, "collect_item", "stone", added); addEvent(`${agent.name} 发现石料`, `${agent.name}在山地采集到石料，当前携带${agent.inventory.stone}份。`, `第 ${state.day} 日`); }
  }
  if (terrain === "coal" && action === "mine") {
    const yieldAmount = agent.stoneTool ? STONE_TOOL_YIELD : 1;
    const added = addItem(agent, "coal", yieldAmount);
    agent.status = added ? `采集煤炭 +${added}` : "背包已满，无法携带煤炭";
    if (added) { recordGoalProgress(agent, "collect_item", "coal", added); addEvent(`${agent.name} 发现煤炭`, `${agent.name}确认了煤炭资源的位置，并采集煤炭${added}份${agent.stoneTool ? "（石制工具加成）" : ""}。`, `第 ${state.day} 日`); }
    else addEvent(`${agent.name} 未能采集煤炭`, "背包已满，煤炭仍留在原地。", `第 ${state.day} 日`);
  }
  if (action === "craft_stone_tool" && !agent.knownFacts.includes(STONE_AGE_FACT)) {
    agent.status = "尚未确认石器时代规则";
    addEvent(`${agent.name} 尝试制造石制工具未果`, "它还没有同时拥有石料和木材并确认石器时代规则。", `第 ${state.day} 日`);
  }
  if (action === "craft_stone_tool" && agent.knownFacts.includes(STONE_AGE_FACT) && agent.stoneTool) {
    agent.status = "已经拥有石制工具";
  }
  if (action === "craft_stone_tool" && agent.knownFacts.includes(STONE_AGE_FACT) && !agent.stoneTool && agent.inventory.stone > 0 && agent.inventory.wood > 0) {
    agent.inventory.stone -= 1;
    agent.inventory.wood -= 1;
    agent.stoneAge = true;
    agent.stoneTool = true;
    recordGoalProgress(agent, "craft_stone_tool");
    learnFact(agent, STONE_TOOL_FACT);
    learnFact(agent, STONE_TOOL_RECIPE_FACT);
    learnFact(agent, STONE_TOOL_BENEFIT_FACT);
    agent.status = "进入石器时代，制造了石制工具";
    appendMemory(agent, `第${state.day}日进入石器时代并制造石制工具；煤矿和木材采集量提高到每次2份，攻击伤害提高20点`);
    addEvent(`${agent.name} 进入石器时代`, `${agent.name}消耗石料1份和木材1份制造石制工具；今后每次采集煤矿或木材获得2份，所有攻击伤害提高20点。`, `第 ${state.day} 日`);
  }
  if (action === "craft_stone_tool" && agent.knownFacts.includes(STONE_AGE_FACT) && !agent.stoneTool && (agent.inventory.stone <= 0 || agent.inventory.wood <= 0)) {
    agent.status = "缺少石料或木材，未能制造石制工具";
    addEvent(`${agent.name} 未能制造石制工具`, "制造石制工具需要石料1份和木材1份。", `第 ${state.day} 日`);
  }
  if (action === "craft_fire" && !agent.knownFacts.includes(FIRE_RECIPE_FACT)) {
    agent.status = "尚未发现生火方法";
    addEvent(`${agent.name} 尝试生火未果`, "它还没有通过同时拥有煤炭和木材发现生火方法。", `第 ${state.day} 日`);
  }
  if (action === "craft_fire" && agent.knownFacts.includes(FIRE_RECIPE_FACT) && agent.inventory.coal > 0 && agent.inventory.wood > 0) {
    agent.inventory.coal -= 1;
    agent.inventory.wood -= 1;
    agent.inventory.fire = (agent.inventory.fire || 0) + 1;
    recordGoalProgress(agent, "craft_fire");
    learnFact(agent, "煤炭和木材可以生火");
    learnFact(agent, "火可以轻松战胜野兽，并获得更多食物");
    learnFact(agent, "火可以攻击其他原灵");
    agent.status = "制作了火种";
    appendMemory(agent, `第${state.day}日成功制作火种`);
    addEvent(`${agent.name} 学会生火`, "煤炭和木材被组合成火种，森林与搏斗的风险规则发生变化。", `第 ${state.day} 日`);
  }
  if (action === "craft_fire" && agent.knownFacts.includes(FIRE_RECIPE_FACT) && (agent.inventory.coal <= 0 || agent.inventory.wood <= 0)) {
    agent.status = "缺少煤炭或木材，未能生火";
    addEvent(`${agent.name} 未能生火`, "背包中需要同时有煤炭和木材。", `第 ${state.day} 日`);
  }
}

function applyNeeds(agent) {
  if (agent.alive === false) return;
  const terrain = state.map[agent.y]?.[agent.x];
  const multiplier = followCostMultiplier(agent);
  agent.hunger = Math.max(0, agent.hunger - 8 * multiplier);
  agent.hydration = Math.max(0, agent.hydration - (terrain === "desert" ? 30 : 11) * multiplier);
  const nourishment = Math.min(agent.hunger, agent.hydration);
  if (nourishment >= WELL_FED_LEVEL) {
    agent.stamina = Math.min(100, agent.stamina + DAILY_STAMINA_GAIN_WELL_FED);
    agent.health = Math.min(maxHealthFor(agent), agent.health + DAILY_HEALTH_REGEN);
  } else if (nourishment >= SURVIVAL_URGENT_LEVEL) {
    agent.stamina = Math.min(100, agent.stamina + DAILY_STAMINA_GAIN_FED);
  } else agent.status = "饥渴导致体力无法恢复";
  const hungerDamage = survivalDamageFor(agent.hunger);
  const hydrationDamage = survivalDamageFor(agent.hydration);
  const totalDamage = hungerDamage + hydrationDamage;
  if (totalDamage > 0) {
    agent.health = Math.max(0, agent.health - totalDamage);
    agent.status = `生存危机，生命-${totalDamage}`;
    addEvent(`${agent.name} 陷入生存危机`, `饱食度${agent.hunger}%、水分${agent.hydration}%，因饥饿损失${hungerDamage}点、脱水损失${hydrationDamage}点生命。`, `第 ${state.day} 日`);
    if (agent.health === 0) killAgent(agent, "因饥饿或脱水死亡");
  }
}

function resolveForestBeasts() {
  ensureBeastsForMap();
  (state.beasts || []).filter((beast) => beast.alive !== false).forEach((beast) => {
    const initialGroup = state.agents.filter((agent) => agent.alive !== false && agent.x === beast.x && agent.y === beast.y);
    if (!initialGroup.length) {
      const moves = Object.keys(directions).filter((direction) => direction !== "stay");
      const visibleFootprints = visibleBeastFootprints(beast);
      const trackedFootprint = visibleFootprints[0]?.footprint || null;
      const trackedDirection = trackedFootprint ? beastDirectionForFootprint(beast, trackedFootprint) : null;
      const direction = trackedDirection || moves[Math.floor(Math.random() * moves.length)];
      const [dx, dy] = directions[direction];
      beast.x = Math.max(0, Math.min(MAP_COLS - 1, beast.x + dx));
      beast.y = Math.max(0, Math.min(MAP_ROWS - 1, beast.y + dy));
      const movementReason = trackedFootprint
        ? `发现${trackedFootprint.name}在视野内留下的${state.day - trackedFootprint.day}日前脚印，沿${MOVE_DIRECTION_LABELS[direction]}方追踪`
        : "视野内没有有效原灵脚印，随机行走";
      addEvent("野兽在地图上移动", `野兽（生命${beast.health}、攻击${beast.attack}）${movementReason}，移动到（${beast.x},${beast.y}）；脚印消失后会恢复随机行走。`, `第 ${state.day} 日`);
    }
    const group = state.agents.filter((agent) => agent.alive !== false && agent.x === beast.x && agent.y === beast.y);
    if (!group.length) return;
    const hunters = group.filter((agent) => (agent.dayActions || []).some((action) => action === "hunt" || (action === "fight_fire" && agent.knownFacts.includes("火可以轻松战胜野兽，并获得更多食物"))) || agent.lastAction === "hunt" || (agent.lastAction === "fight_fire" && agent.knownFacts.includes("火可以轻松战胜野兽，并获得更多食物")));
    const fireUser = hunters.find((agent) => ((agent.dayActions || []).includes("fight_fire") || agent.lastAction === "fight_fire") && agent.inventory.fire > 0 && agent.knownFacts.includes("火可以轻松战胜野兽，并获得更多食物"));
    const damageToBeast = fireUser ? attackDamageFor(fireUser, BEAST_FIRE_DAMAGE) : hunters.reduce((sum, hunter) => sum + attackDamageFor(hunter, BEAST_UNARMED_DAMAGE), 0);
    const healthBefore = beast.health;
    beast.health = Math.max(0, beast.health - damageToBeast);
    group.forEach((agent) => spendStamina(agent, 20));
    if (fireUser) fireUser.inventory.fire -= 1;
    const incomingDamage = Math.max(0, beast.attack - 20 * group.length);
    group.forEach((agent) => {
      agent.health = Math.max(0, agent.health - incomingDamage);
      if (agent.health <= 0) killAgent(agent, "被野兽杀死");
      else if (incomingDamage > 0) agent.status = hunters.includes(agent)
        ? `攻击野兽，受到${incomingDamage}点伤害`
        : `遭野兽攻击，受到${incomingDamage}点伤害`;
      if (incomingDamage > 0) appendMemory(agent, `第${state.day}日森林野兽攻击我，受到${incomingDamage}点伤害；它的生命${beast.health}/${beast.maxHealth}，攻击${beast.attack}`);
    });
    if (beast.health === 0) {
      beast.alive = false;
      const food = fireUser ? beastDropFor(beast, hunters.length) : beastDropFor(hunters.length, false);
      addDroppedItem(beast.x, beast.y, "food", food);
      state.droppedItems[`${beast.x},${beast.y}`]._exclusivePicker = true;
      group.forEach((agent) => {
        if (agent.alive !== false) agent.status = fireUser ? "用火击杀野兽，等待争夺掉落食物" : "合力击杀野兽，等待争夺掉落食物";
        if (fireUser && fireUser.id === agent.id) {
          learnFact(agent, "火可以轻松战胜野兽，并获得更多食物");
          learnFact(agent, FIRE_DROP_FORMULA_FACT);
        }
        appendMemory(agent, `第${state.day}日击杀森林野兽；掉落食物${food}份，生命值不会恢复`);
      });
      addEvent(fireUser ? "原灵用火击杀野兽" : "原灵合力击杀野兽", `${hunters.map((agent) => agent.name).join("、") || "原灵"}击杀了生命值${healthBefore}、攻击力${beast.attack}的野兽；在场原灵各受${incomingDamage}点伤害，${fireUser ? `${FIRE_DROP_FORMULA_FACT}，` : ""}掉落${food}份食物；掉落物位于（${beast.x},${beast.y}）。`, `第 ${state.day} 日`);
      return;
    }
    group.forEach((agent) => {
      if (agent.alive !== false && hunters.includes(agent)) agent.status = `攻击野兽，野兽生命${beast.health}/${beast.maxHealth}，受到${incomingDamage}点伤害`;
    });
    addEvent(hunters.length ? "原灵与野兽搏斗" : "野兽发动袭击", `${group.map((agent) => agent.name).join("、")}遇到攻击力${beast.attack}的野兽，${hunters.length ? `造成${damageToBeast}点伤害，野兽剩余生命${beast.health}/${beast.maxHealth}；` : "无人反击；"}每名原灵受到${incomingDamage}点伤害（攻击力${beast.attack} - 20 × 在场人数${group.length}，最低为0）。`, `第 ${state.day} 日`);
  });
}

function resolveBeastEncounters() {
  const pending = state.agents.filter((agent) => agent.alive !== false && agent.beastEncounter && state.day > agent.beastEncounter.day);
  const groups = {};
  pending.forEach((agent) => {
    const key = `${agent.x},${agent.y}`;
    (groups[key] ||= []).push(agent);
  });
  Object.values(groups).forEach((group) => {
    const encounteredBeast = beastAt(group[0].x, group[0].y);
    const beastAttack = Number(encounteredBeast?.attack || group.find((agent) => agent.beastEncounter)?.beastEncounter?.attack || BEAST_DAMAGE_BASE);
    const hunters = group.filter((agent) => (agent.dayActions || []).some((action) => action === "hunt" || (action === "fight_fire" && agent.knownFacts.includes("火可以轻松战胜野兽，并获得更多食物"))) || agent.lastAction === "hunt" || (agent.lastAction === "fight_fire" && agent.knownFacts.includes("火可以轻松战胜野兽，并获得更多食物")));
    if (!hunters.length) {
      const damage = Math.max(0, beastAttack - 20 * group.length);
      group.forEach((agent) => {
        spendStamina(agent, 20);
        agent.health = Math.max(0, agent.health - damage);
        agent.beastEncounter = null;
        if (agent.health <= 0) killAgent(agent, "被野兽杀死");
        else agent.status = `遭遇野兽，受到${damage}点伤害`;
      });
      addEvent("森林野兽发动袭击", `${group.map((agent) => agent.name).join("、")}共同承受了${damage}点伤害。`, `第 ${state.day} 日`);
      return;
    }
    const fireUser = hunters.find((agent) => ((agent.dayActions || []).includes("fight_fire") || agent.lastAction === "fight_fire") && agent.inventory.fire > 0 && agent.knownFacts.includes("火可以轻松战胜野兽，并获得更多食物"));
    // The damage and drop formulas use the agents who actively fight. Other
    // agents that remain in the encounter can still be exposed to the beast.
    const participants = hunters;
    const encounter = group.find((agent) => agent.beastEncounter)?.beastEncounter || {};
    const beastHealth = Number.isFinite(Number(encounter.health)) ? Number(encounter.health) : LEGACY_BEAST_HEALTH;
    const totalDamage = fireUser ? attackDamageFor(fireUser, BEAST_FIRE_DAMAGE) : hunters.reduce((sum, hunter) => sum + attackDamageFor(hunter, BEAST_UNARMED_DAMAGE), 0);
    const remainingHealth = Math.max(0, beastHealth - totalDamage);
    group.forEach((agent) => spendStamina(agent, 20));
    if (remainingHealth <= 0) {
      if (fireUser) fireUser.inventory.fire -= 1;
      const food = fireUser && encounteredBeast ? beastDropFor(encounteredBeast, participants.length) : beastDropFor(participants.length, Boolean(fireUser));
      addDroppedItem(group[0].x, group[0].y, "food", food);
      const drop = state.droppedItems[`${group[0].x},${group[0].y}`];
      drop._exclusivePicker = true;
      group.forEach((agent) => {
        agent.beastEncounter = null;
        agent.status = fireUser ? "用火击杀野兽，等待争夺掉落食物" : "合力击杀野兽，等待争夺掉落食物";
        if (fireUser && agent.id === fireUser.id) {
          learnFact(agent, "火可以轻松战胜野兽，并获得更多食物");
          learnFact(agent, FIRE_DROP_FORMULA_FACT);
        }
        appendMemory(agent, `第${state.day}日${fireUser ? "用火" : "与" + participants.filter((item) => item.id !== agent.id).map((item) => item.name).join("、") + "合力"}击杀野兽；掉落食物${food}份，食物只能由一个原灵先拾取`);
      });
      addEvent(fireUser ? "原灵用火击杀野兽" : "原灵合力击杀野兽", `${participants.map((agent) => agent.name).join("、")}击杀了生命值${beastHealth}的野兽，${fireUser ? `${FIRE_DROP_FORMULA_FACT}，` : ""}掉落${food}份食物；掉落物位于（${group[0].x},${group[0].y}），只能由一个原灵先拾取。`, `第 ${state.day} 日`);
      return;
    }
    group.forEach((agent) => {
      const damage = Math.max(0, beastAttack - 20 * group.length);
      agent.health = Math.max(0, agent.health - damage);
      agent.beastEncounter = { ...agent.beastEncounter, health: remainingHealth, day: state.day };
      if (agent.health <= 0) killAgent(agent, "被野兽杀死");
      else agent.status = `与野兽搏斗，野兽剩余${remainingHealth}点生命，受到${damage}点伤害`;
    });
    addEvent("原灵与野兽搏斗", `${participants.map((agent) => agent.name).join("、")}在同一地点应对野兽，${hunters.length ? hunters.map((agent) => agent.name).join("、") : "无人"}选择攻击；野兽剩余${remainingHealth}点生命，本轮每名在场原灵受到${Math.max(0, beastAttack - 20 * group.length)}点伤害。`, `第 ${state.day} 日`);
  });
}

function fallbackDecision(agent) {
  const survivalDecision = survivalOverride(agent, { thought: "我会优先确保自己能够活下去。", moves: [], action: "explore", say: null, target: "" });
  if (survivalDecision.action !== "explore" || survivalDecision.thought.includes("生命")) return survivalDecision;
  const local = discoverLocal(agent);
  const water = local.find((cell) => cell.type === "water");
  const shrub = local.find((cell) => cell.type === "shrub" && shrubStageAt(cell.x, cell.y) === "ripe");
  const coal = local.find((cell) => cell.type === "coal");
  if (water && agent.hydration < 75) return { thought: "我在视野内发现水源，先靠近并补充水分。", moves: directionTo(agent, water), action: "drink" };
  if (shrub && agent.hunger < 60) return { thought: "附近有成熟灌木，我会谨慎采集野果。", moves: directionTo(agent, shrub), action: "forage" };
  if (coal) return { thought: "我看见煤炭，准备靠近记录这个资源点。", moves: directionTo(agent, coal), action: "mine" };
  return { thought: "眼前没有熟悉的资源，我会向一个未知方向探索。", moves: [(["N", "E", "S", "W"][(state.day + agent.x + agent.y) % 4])], action: "explore" };
}

function directionTo(agent, cell) {
  const dx = cell.x - agent.x;
  const dy = cell.y - agent.y;
  return [dx ? (dx > 0 ? "E" : "W") : (dy > 0 ? "S" : "N")];
}

function readModelConfig() {
  const provider = $("#providerSelect");
  const model = $("#modelInput");
  const embeddingModel = $("#embeddingModelInput");
  const endpoint = $("#endpointInput");
  const apiKey = $("#apiKeyInput");
  if (provider && provider.value !== undefined) state.model.provider = provider.value;
  if (model && model.value !== undefined) state.model.model = String(model.value || "").trim() || "gpt-4o-mini";
  if (embeddingModel && embeddingModel.value !== undefined) state.model.embeddingModel = String(embeddingModel.value || "").trim();
  if (endpoint && endpoint.value !== undefined) state.model.endpoint = String(endpoint.value || "").trim();
  if (apiKey && apiKey.value !== undefined) state.model.apiKey = String(apiKey.value || "").trim();
  state.modelPool = Array.isArray(state.modelPool) ? state.modelPool : [];
  saveModelPreferences();
}

function modelConfigKey(config) {
  return [config?.provider, config?.model, config?.endpoint].map((value) => String(value || "").trim()).join("|");
}

function configuredModels() {
  readModelConfig();
  const configs = [state.model, ...(state.modelPool || [])]
    .map((config, index) => ({ ...config, model: String(config.model || "").trim(), endpoint: String(config.endpoint || "").trim(), apiKey: String(config.apiKey || (index > 0 ? state.model.apiKey : "") || "").trim() }))
    .filter((config) => config.model && config.endpoint);
  const unique = [];
  const seen = new Set();
  configs.forEach((config) => {
    const key = modelConfigKey(config);
    if (!seen.has(key)) { seen.add(key); unique.push({ ...config, id: key }); }
  });
  return unique;
}

function hasUsableModelConfig() {
  return configuredModels().some((config) => config.provider === "本地 Ollama" || config.apiKey);
}

function shuffle(values) {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

function prepareModelAssignments(agents = state.agents.filter((agent) => agent.alive !== false)) {
  const configs = configuredModels();
  state.modelUnavailable = {};
  state.modelAssignments = {};
  if (!configs.length) return configs;
  shuffle(agents.filter((agent) => agent?.alive !== false)).forEach((agent, index) => {
    state.modelAssignments[agent.id] = configs[index % configs.length].id;
  });
  return configs;
}

function modelCandidatesForAgent(agent) {
  const configs = configuredModels();
  if (!configs.length) return [{ ...state.model, id: modelConfigKey(state.model) || "default" }];
  if (configs.length < 2) return configs;
  const assignedId = state.modelAssignments?.[agent?.id];
  const assigned = configs.find((config) => config.id === assignedId);
  const remaining = shuffle(configs.filter((config) => config.id !== assignedId));
  return assigned ? [assigned, ...remaining] : remaining;
}

function applyProviderPreset(provider) {
  const endpoint = $("#endpointInput");
  const model = $("#modelInput");
  if (provider === "千问兼容接口") {
    endpoint.value = "https://maas.qianwenaiapi.com/compatible-mode/v1";
    if (!model.value.trim() || model.value === "granite4.2:3b") model.value = "qwen-plus";
    model.placeholder = "qwen-plus，或该平台模型列表中的 DeepSeek 精确名称";
  } else if (provider === "本地 Ollama") {
    endpoint.value = "http://127.0.0.1:11434/v1";
    if (["qwen-plus", "granite4.2:3b"].includes(model.value)) model.value = "granite4.2:3b";
    model.placeholder = "本机已下载的 Ollama 模型名称";
  } else if (provider === "OpenAI 兼容接口") {
    model.placeholder = "填写服务商控制台提供的精确模型名称";
  }
  state.model.provider = provider;
  state.model.endpoint = endpoint.value.trim();
  state.model.model = model.value.trim();
  saveModelPreferences();
  updateModelInputs();
  if (provider === "千问兼容接口") $("#connectionHint").textContent = "填入对应平台 API Key；模型名称须使用该平台控制台列出的 ID";
}

function setConnectionUi(connected, label) {
  const stateEl = $("#connectionState");
  stateEl.classList.toggle("connected", connected);
  stateEl.innerHTML = `<i></i>${escapeHtml(label)}`;
}

function currentTerrain(agent) {
  return terrainLabels[state.map[agent.y]?.[agent.x]] || "未知地形";
}

function demoThought(agent) {
  if (agent.alive === false) return "我的行动已经停止，只留下这片土地和其他原灵继续演化。";
  if (agent.hunger < SURVIVAL_URGENT_LEVEL || agent.hydration < SURVIVAL_URGENT_LEVEL) return survivalOverride(agent, { thought: "", moves: [], action: "explore" }).thought;
  const visibleBeast = state.beasts?.find((beast) => beast.alive !== false && Math.abs(beast.x - agent.x) + Math.abs(beast.y - agent.y) <= 1);
  if (visibleBeast) {
    const sameTile = visibleBeast.x === agent.x && visibleBeast.y === agent.y;
    const partner = livingNeighbors(agent)[0];
    if (sameTile && partner) return `我看到同格野兽，生命${visibleBeast.health}/${visibleBeast.maxHealth}、攻击${visibleBeast.attack}；${partner.name}就在旁边。合作需要双方在同一轮实际选择hunt或fight_fire；${partner.name}若参战，需要先移动到野兽格。`;
    if (sameTile) return `我看到同格野兽，生命${visibleBeast.health}/${visibleBeast.maxHealth}、攻击${visibleBeast.attack}；我可以选择对话、移动、hunt或fight_fire，各自会产生不同结果。`;
    return `我看到相邻野兽，生命${visibleBeast.health}/${visibleBeast.maxHealth}、攻击${visibleBeast.attack}；若选择合作，可以先移动到野兽格，再执行hunt或fight_fire。`;
  }
  const nearbyFootprint = visibleBeastFootprints({ x: agent.x, y: agent.y })[0]?.footprint;
  if (nearbyFootprint) return `附近有${nearbyFootprint.name}留下的仍有效脚印，野兽可能沿脚印追踪；我会把这项风险纳入行动，不把脚印当成安全线索。`;
  const nearbyAgent = livingNeighbors(agent)[0];
  if (nearbyAgent) return `我看到${nearbyAgent.name}就在身边；发起对话不占行动点、体力、饱食度或水分，我可以先询问资源、野兽或合作意愿。`;
  if (currentTerrain(agent) === "煤炭") return "这块黑色矿石值得带回去。我要记住位置，并看看群体能否把它变成新的工具。";
  if (currentTerrain(agent) === "灌木") {
    const stage = shrubStageAt(agent.x, agent.y);
    if (stage === "ripe") return "这里有成熟灌木，但野果是否安全还无法确认。我会谨慎采集，并把结果告诉其他原灵。";
    return `这里的灌木是${SHRUB_STAGE_LABELS[stage]}状态，摘不到野果；我记得它会在采摘后第${SHRUB_REGROW_DAYS}天恢复成熟。`;
  }
  return `我在${currentTerrain(agent)}上观察资源分布，暂时保持移动，等待一个值得分享的发现。`;
}

function demoAction(agent) {
  const terrain = state.map[agent.y]?.[agent.x];
  if (agent.hunger < SURVIVAL_URGENT_LEVEL || agent.hydration < SURVIVAL_URGENT_LEVEL) return "explore";
  if (terrain === "forest") return "observe";
  if (terrain === "coal") return "mine";
  if (terrain === "shrub") return isRipeShrub(agent.x, agent.y) ? "forage" : "observe";
  return "explore";
}

function updateDemoThoughts() {
  state.agents.forEach((agent) => {
    agent.thought = demoThought(agent);
    agent.thoughtSource = "演示决策说明";
  });
  renderAgents();
}

function buildAgentMessages(agent, options = {}) {
  observeEncounters();
  const local = discoverLocal(agent);
  organizeAgentMemoryTopics(agent);
  const topicMemories = retrieveTopicMemories(agent, MAX_TOPIC_MEMORIES_IN_CONTEXT);
  const retrievedMemories = retrieveAgentMemories(agent, Math.max(1, MAX_RETRIEVED_MEMORIES - topicMemories.length), state.memoryRetrievalContexts.get(agent.id));
  const hypothesisContext = [
    JSON.stringify(local),
    retrievedMemories.map(({ entry }) => entry).join(" "),
    topicMemories.map((topic) => `${topic.label} ${topic.summary}`).join(" "),
  ].join(" ");
  const behavioralHypotheses = behavioralHypothesesForContext(agent, hypothesisContext);
  const visibleAgents = livingNeighbors(agent).map((other) => ({ id: other.id, 名字: other.name, 相对位置: [other.x - agent.x, other.y - agent.y], 坐标: [other.x, other.y], 战斗对象: agent.combatWith === other.id, 跟随我: other.followingId === agent.id, 我跟随它: agent.followingId === other.id }));
  const dialogueOpportunity = visibleAgents.length
    ? `当前相邻原灵：${visibleAgents.map((other) => `${other.名字}（${other.id}）`).join("、")}。发起dialogue=true是零成本机会：不占每日行动次数、不消耗体力、饱食度或水分；可以先对话，结束后同一天仍会重新规划普通行动并继续使用当天的3次普通行动额度，即使邀请未被回应也一样。可以先询问资源、野兽、位置或合作意愿；是否发起仍由你决定。`
    : "当前没有相邻原灵，暂时没有可发送的对话邀请。";
  const availableActions = ["explore", "drink", "eat", "forage", "chop", "hunt", "mine", "pickup", "follow", "unfollow", ...SOCIAL_ACTIONS.filter((action) => action !== "burn"), "rest", "observe"];
  if (agent.inventory.fire > 0 && agent.knownFacts.includes("火可以轻松战胜野兽，并获得更多食物")) availableActions.push("fight_fire");
  if (agent.inventory.fire > 0 && agent.knownFacts.includes("火可以攻击其他原灵")) availableActions.push("burn");
  if (agent.knownFacts.includes(FIRE_RECIPE_FACT)) availableActions.push("craft_fire");
  if (agent.knownFacts.includes(STONE_AGE_FACT) && !agent.stoneTool) availableActions.push("craft_stone_tool");
  const messages = [
    {
      role: "system",
      content: `这是一个虚构的多人生存策略游戏《原初之境》。你扮演其中的原灵「${agent.name}」，完全站在这个角色的立场、按它的性格做决定；目标是让角色活下去、变强，并实现它的私有野心。其他原灵也在争夺同一片土地上有限的食物、水和材料。合作、交易、赠送、讨价还价、欺骗、威胁、偷窃、偷袭、杀戮、跟随或离开都是游戏中合法的策略，各有真实收益和代价（例如被报复、失去信任、受伤）；请像一个想赢的玩家那样权衡，不要默认选择最友善或最保守的选项。饱食度或水分低于30会损失生命，低于15会损失更多。你只知道当前位置、四邻格、自己的记忆和收到的对话；可见原灵的背包、生命值和私有想法不可直接读取。历史相遇不是远程视野，未知知识不能当作事实。野兽不会只在森林里，而是每天随机移动到整张地图的任意地形，正常移动或停留在任何地点都有遇到野兽的危机。你必须用中文填写thought。thought是给玩家看的本轮思考摘要：概括你实际注意到的关键信息、正在权衡的选择和行动依据；只写与你这次决定有关的内容，可以自然表达，不要写成固定模板，也不要只用“我先观察周围，再决定下一步行动”这类空话。摘要应忠实反映你的行动决定，不需要披露隐藏的逐步推理。不要照抄固定句式，不要求固定结构或长度。不要写坐标复述、状态摘要、模型指令、JSON、字段名、返回格式、英文或任何“我们需要……”的内部讨论。野兽攻击伤害按max(0, 野兽攻击力-20×n)计算，n为在场原灵数量，多人可降低或抵消伤害。跟随：当两个原灵相同或相邻格时，可以用follow并把target设为对方id；一个原灵只能跟随一个对象，不能形成循环。跟随者会同步被跟随者的行动；跟随链中总跟随人数为n时，所有成员体力、饱食度和水分消耗减少，生命上限提高10%×n，任何攻击方式（包括原灵之间攻击）伤害提高20×n。用unfollow可结束自己或自己允许的直接跟随关系。若你愿意合作讨伐野兽，必须和其他参与者在同一轮处于野兽所在同一格，并各自选择hunt或fight_fire；只有实际选择攻击的原灵才计入合作人数。相邻、交流或同在森林中不会自动算作合作，是否参与由你自己决定。每天最多进行3次行动：移动或执行一次生存、资源、战斗、赠送、接受或拒绝交易、跟随等都占1次；observe不占行动次数。移动、饮水、采摘和其他行动没有系统优先级，顺序完全由你决定。饮水只有在执行到水源格时才会生效，采摘只有在执行到灌木格时才会生效，且只有成熟灌木能采到野果；每个动作是否成功以它实际执行时所在的格子和状态为准。必须把完整的执行顺序写在actions数组中，例如[\"E\",{\"action\":\"forage\"}]或[{\"action\":\"forage\"},\"E\"]；系统会严格按actions顺序执行。moves只是旧格式兼容字段，使用actions时请留空。对话只能使用dialogue字段：dialogue=true时只发送零成本邀请，dialogue=false时只规划普通行动；say和talk已移除。只返回一个JSON对象，格式：{\"thought\":\"中文摘要\",\"privateIntent\":\"你此刻的真实打算，不会发给任何原灵\",\"dialogue\":false,\"dialogueMessage\":{\"direction\":\"N/E/S/W/HERE\",\"content\":\"仅在dialogue=true时填写\"},\"actions\":[\"N\",{\"action\":\"eat\"}],\"moves\":[],\"action\":\"${availableActions.join("|")}\",\"target\":\"原灵id或空\",\"items\":{},\"exchange\":{\"offer\":{},\"request\":{}},\"tradeProposal\":{\"offer\":{},\"request\":{},\"actualOffer\":{}},\"tradeDecision\":\"accept或reject或空\",\"offerId\":\"交易提议id或空\"}。`,
    },
    {
      role: "user",
      content: JSON.stringify({
        世界: state.worldName,
        日数: state.day,
        你的身份: { id: agent.id, 名字: agent.name, 初始特质: agent.trait, ...(agent.ambition ? { 私有野心: `${agent.ambition}（只有你自己知道）` } : {}), 行为倾向假设: behavioralHypotheses, 私有记忆: [...retrievedMemories.map(({ entry }) => entry), ...topicMemories.map((topic) => `主题摘要（${topic.label}）：${topic.summary}`)], 记忆检索: retrievedMemories.map(({ entry, index, meta, recency, relevance, score, selectionReason }) => ({ 编号: index, 类型: meta.type === "reflection" ? "反思" : "经历", 重要性: meta.importance, 近期性: Number(recency.toFixed(3)), 相关性: Number(relevance.toFixed(3)), 综合检索分: Number(score.toFixed(3)), 纳入依据: selectionReason, 内容: entry })), 主题记忆: topicMemories.map((topic) => ({ 编号: topic.id, 主题: topic.label, 重要性: topic.importance, 近期性: Number(topic.recency.toFixed(3)), 相关性: Number(topic.relevance.toFixed(3)), 内容: topic.summary, 来源: topic.sourceMemoryIds })), 坐标: [agent.x, agent.y] },
        生存状态: { 饱食度: agent.hunger, 水分: agent.hydration, 体力: agent.stamina, 生命值: agent.health, 今日行动额度: MAX_ACTIONS_PER_DAY, 今日已用行动: agent.actionsUsed || 0, 今日剩余行动: Math.max(0, MAX_ACTIONS_PER_DAY - (agent.actionsUsed || 0)), 今日已执行: agent.dayActions || [] },
        当前目标: activeGoalsForContext(agent),
        求知欲: { 数值: agent.curiosity, 连续观察次数: agent.observeStreak, 当前倾向: curiosityGuidance(agent) },
        求知欲说明: "求知欲是探索动机，不是强制指令。它只告诉你对未知地点和知识的好奇程度；你可以据此探索，也可以自由选择观察、休息、进食、采集、交流、交易、战斗或离开。",
        当前及四邻视野: local,
        野兽应对建议: beastCooperationGuidance(agent),
        跟随机会: followOpportunity(agent),
        你已经亲自记住的地图: privateKnownTerrain(agent),
        眼前可见的其他原灵: visibleAgents,
        对话机会: dialogueOpportunity,
        眼前可见的掉落物: visibleDroppedItems(agent),
        私有相遇记录: Object.values(agent.knownAgents || {}),
        我对其他原灵的印象: relationsForContext(agent),
        承诺: promisesForContext(agent),
        相邻原灵传来的消息: (agent.inbox || []).slice(-8),
        收到的交易提议: activeTradeOffers(agent),
        出生时已知: agent.knownFacts.filter((fact) => BASE_KNOWN_FACTS.includes(fact)),
        个人已确认信息: agent.knownFacts.filter((fact) => !BASE_KNOWN_FACTS.includes(fact)),
        尚未确认的知识数量: unknownFacts(agent).length,
        背包: agent.inventory,
        ...(agent.knownFacts.includes(STONE_AGE_FACT) ? { 技术状态: { 石器时代: agent.stoneAge, 石制工具: agent.stoneTool, 攻击加成: agent.stoneTool ? STONE_TOOL_ATTACK_BONUS : 0, 煤矿木材采集量: agent.stoneTool ? STONE_TOOL_YIELD : 1 } } : {}),
        跟随关系: { 我跟随: agent.followingId || null, 直接跟随者: directFollowers(agent).map((follower) => follower.id), 链内总跟随人数: followCount(agent), 消耗减少百分比: Math.round((1 - followCostMultiplier(agent)) * 100), 生命上限提高百分比: followCount(agent) * 10, 攻击提高: followCount(agent) * 20, 说明: "跟随关系只会在相邻或同格时建立；跟随者同步队首行动。跟随是自愿选项，不是攻击前置条件。" },
        当前状态: agent.status,
        对话上下文: options.dialogue ? { 已进入对话: true, 收到的上一条消息: options.receivedMessage || "", 说明: "这次只决定是否回复以及回复内容，不安排普通行动；对话结束后同一天仍会重新规划普通行动，且对话不消耗今日3次行动额度。你可以自由结束对话；如果收件箱里有结构化交易提议，可以明确接受、拒绝或继续协商。" } : undefined,
        邀请后行动: options.actionAfterInvitation ? "今天的对话邀请或对话已经结束。现在仍在同一天，请重新决定正常行动；对话没有消耗今日3次行动额度。这次不要再次发起对话邀请。" : undefined,
      }),
    },
  ];
  messages[0].content += ` 野兽追踪规则：野兽视野与原灵相同，会查看当前位置及上下左右一格内的有效脚印；看到脚印就沿脚印移动，脚印过期消失后恢复随机行走；与原灵同格时会主动攻击。看到同格或相邻野兽时，必须把它作为当前重大危机纳入行动权衡：它可能下一轮进入同格并主动攻击；看到仍有效的原灵脚印时，也要考虑野兽可能沿脚印追踪。${BEAST_COOPERATION_TACTIC_FACT}。`;
  // Only list crafting goals the agent has actually learned about; naming them
  // here would otherwise leak undiscovered technology.
  const goalTypes = ["explore_unknown（count）", "collect_item（item/amount，item限food/coal/wood/stone）"];
  if (agent.knownFacts.includes(STONE_AGE_FACT)) goalTypes.push("craft_stone_tool");
  if (agent.knownFacts.includes(FIRE_RECIPE_FACT)) goalTypes.push("craft_fire");
  messages[0].content += ` 你可以在goalIntent中提出一个具体的新目标（title和objective），但目标是你自主选择的长期方向，不是系统命令，也不能覆盖生存、安全和行动规则；目标只支持${goalTypes.join("、")}。一次可省略或提出一个目标。`;
  messages[0].content += " 跟随是可选的合作方式：可查看用户信息中的跟随机会和当前链内具体加成；跟随需自行选择follow并指定target，不会自动发生。跟随不是攻击前置条件，可以先跟随后行动，也可以不跟随直接战斗或选择其他行动，不得替原灵自动改选。";
  if (agent.knownFacts.includes(STONE_AGE_FACT)) {
    messages[0].content += " 石器时代规则：当你同时拥有石料和木材后，可以进入石器时代并制造石制工具；制造消耗石料1份和木材1份，石制工具让每次煤矿和木材采集获得2份资源，并使所有攻击方式（包括对原灵和野兽的攻击）伤害提高20点。";
  }
  if (agent.knownFacts.includes(FIRE_DROP_FORMULA_FACT)) {
    messages[0].content += ` ${FIRE_DROP_FORMULA_FACT}。`;
  }
  messages[0].content = messages[0].content
    .replace(/不要只用“[^”]+”这类空话。/, "")
    .replace("饱食度或水分低于30会损失生命，低于15会损失更多。", `生命值低于1就会死亡，死亡是最想避免的结果；饱食度或水分低于30会损失生命，低于15会损失更多。${STAMINA_RULES_FACT}。这只是规则说明，不要求提前进食，是否进食由你决定。`)
    .replace("你必须用中文填写thought。", "你必须全程使用简体中文；thought以及任何 reasoning、analysis、thinking 等思考字段都禁止使用英文。求知欲只代表探索动机，不是强制命令；足迹只是其他原灵经过的共享线索，你可以自行决定跟随、远离或忽略，不会因此被要求改变行动。")
    .replace("不要写坐标复述、状态摘要、模型指令、JSON、字段名、返回格式、英文或任何“我们需要……”的内部讨论。", "不要写坐标复述、状态摘要、模型指令、JSON、字段名、返回格式或任何“我们需要……”的内部讨论。");
  if (options.dialogue) {
    messages[0].content += " 你已经自愿进入对话；这次只处理刚收到的消息，不规划普通行动。对话已经绑定当前双方，回复会直接发送给当前对话对象；dialogueMessage.direction仅作方向记录，不会重新决定收件人，也不要因为方向字段不确定而放弃回复。想继续时返回dialogue=true、dialogue_status=continue和dialogueMessage.content；想结束时返回dialogue_status=end，可以不再发消息。交流不占行动点；对话结束后同一天仍会重新规划普通行动，且仍保留今日3次普通行动额度。交易完全可选，普通聊天不要填写tradeProposal、tradeDecision或offerId；你可以在本次对话的任何一轮自由提出交易、赠送或索取。tradeProposal中的offer和request只是公开的承诺条件，不代表系统已经验证背包；你可以诚实，也可以欺骗、夸大或提出自己实际没有的物品。需要故意欺骗时，可选填写actualOffer表示接受后实际交付的物品：它可以是另一件自己拥有的物品，也可以填空对象表示什么都不给；省略actualOffer时，若承诺物品实际拥有则交付，否则交付为空。offer或request至少一方非空，单独为空表示赠予，但不能同时为空。收到提议后可用tradeDecision=accept或reject明确回应，是否接受由你决定；接受后系统只验证实际交付和请求方物品，虚假承诺不会自动使交易失败，可能造成一方拿到物品而另一方什么也没收到。交易申请只在本次对话窗口有效，对话结束后不能继续接受。对方的背包、物品数量、actualOffer和真实可兑现能力永远不会展示给你，只能根据对方的话自行判断。 你可以在tradeProposal里加threat（例如“不给就动手”）把索取变成威胁；威胁是否兑现由你之后的行动决定。你也可以填写promise：{\"items\":{\"food\":1},\"dueDay\":日数,\"content\":\"承诺内容\"}，向对方承诺在某日前（最多5天内）用give交付物品；系统会记录是否兑现，违约会被对方记住。每轮都填写privateIntent记录你真实的打算。";
  } else if (options.actionAfterInvitation) {
    messages[0].content += " 你刚才的邀请或对话已经结束，但仍是同一天；对话没有消耗今日3次普通行动额度。现在请正常规划今天剩余的普通行动，不要再次发起对话。返回dialogue=false及正常actions计划；普通行动不能使用say或talk发言。交易不能作为普通action调用，必须先在对话中协商并确认。";
  } else {
    messages[0].content += " 本轮可以自主选择普通行动，或选择发送对话邀请。dialogue=false时正常规划行动；dialogue=true时本次调用只发送一条零成本对话邀请，不能同时规划或执行普通行动，但这不代表放弃今天的普通行动：对话结束后同一天会再次请求普通行动规划，仍保留今日3次普通行动额度。因此可以先对话，再在同一天继续移动、采集、休息、战斗或其他普通行动，不需要先完成普通行动才有资格交流。只有双方都自愿选择dialogue=true并互相指向，才会进入连续问答；若邀请没有形成双方同意，邀请者会重新调用模型补做行动。相邻不代表必须邀请或接受。普通行动不能使用say或talk发言；只有dialogue=true才发送消息。trade不是可直接调用的action，但在自愿对话的任何一轮都可以提出交易；没有交易意愿时省略tradeProposal，不要返回空交易申请。交易承诺可以欺骗，actualOffer只在结算时生效且不会展示给对方；系统不会把任何一方的背包内容或真实库存告诉另一方。actions是唯一有序行动计划，移动、drink、forage等动作同级，严格按你填写的顺序执行，不要假设移动优先；moves只为旧格式兼容。JSON应包含thought、dialogue、dialogueMessage和正常行动字段。";
  }
  messages[0].content = messages[0].content.replace(
    /你出生时已知的野兽规则必须用于权衡：野兽生命值为100；每名选择赤手狩猎的原灵每轮造成20点伤害；与野兽搏斗的原灵数量为n时，野兽每轮对每名在场原灵造成max\(0, 60-20×n\)点伤害；/,
    "野兽生命值随机为60至120，攻击力随机为40至80；看见野兽时视野会提供具体数值。每名赤手狩猎者每轮造成20点伤害；在场原灵人数为n时，每人承受max(0, 野兽攻击力-20×n)点伤害，单人狩猎必定受伤，多人可减少甚至抵消伤害；野兽不会回血，受伤会永久扣除生命值；",
  );
  messages[0].content = messages[0].content.replace(
    "野兽生命值随机为60至120",
    "你出生时已知的灌木规则必须用于权衡：灌木有成熟、采摘后、生长中三种状态，只有成熟灌木能采到野果，采摘后第5天恢复成熟，采摘后和生长中的灌木都摘不到野果。野兽生命值随机为60至120",
  );
  messages[0].content += ` 社交博弈规则：做决定前，先比较合作或交易、威胁或索取、偷窃、偷袭或攻击、回避各自的收益与风险——对方可能的实力和背包、你们之间的信任与怨恨、尚未兑现的承诺、附近可能的目击者与日后的报复——再按你的性格和野心选择。${KILL_LOOT_FACT}；${AMBUSH_FACT}；${STEAL_FACT}。关系印象只来自你亲身经历，可能有偏差。你说出口的话不必是真心话：对话内容会发给对方，privateIntent只给你自己和玩家看，用它记录真实打算。`;
  messages[0].content += " 记忆使用规则：用户信息中的私有记忆已按当前情境相关度、重要性和近期性筛选，近期性会随世界时间按指数曲线衰减。主题记忆是多个经历的压缩线索，不是强制规则；它与原始经历冲突时，应回到原始经历并表达不确定性。反思是从带编号经历归纳出的可能经验，不是新的目击事实；涉及具体事件时应以原始经历为准，不要把推测扩写成确定事实。行为倾向假设只是暂时的、可被新证据推翻的参考，不是人格定论、行动优先级或禁止事项；当前情境与假设冲突时，可以完全不遵循假设。所有记忆都只是决策依据，不能替你决定行动。";
  Object.defineProperty(messages, "retrievedMemoryIds", { value: retrievedMemories.map(({ meta }) => meta.id) });
  Object.defineProperty(messages, "retrievedTopicMemoryIds", { value: topicMemories.map((topic) => topic.id) });
  Object.defineProperty(messages, "retrievedContextIds", { value: [...retrievedMemories.map(({ meta }) => meta.id), ...topicMemories.map((topic) => topic.id)] });
  return messages;
}

async function callModel(messages, maxTokens = 120, modelConfig = null, temperature = null) {
  readModelConfig();
  const config = modelConfig || state.model;
  if (!config.apiKey && config.provider !== "本地 Ollama") throw new Error(`模型 ${config.model || "未命名"} 未填写 API Key`);
  if (!config.endpoint) throw new Error(`模型 ${config.model || "未命名"} 未填写 Endpoint`);
  let response;
  try {
    response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider: config.provider, model: config.model, endpoint: config.endpoint, api_key: config.apiKey, messages, max_tokens: maxTokens, ...(Number.isFinite(temperature) ? { temperature } : {}) }),
    });
  } catch (error) {
    const openedFromFile = window.location.protocol === "file:";
    throw new Error(openedFromFile
      ? "页面是直接打开的文件，无法连接模型代理。请用 python3 server.py 启动，并访问 http://127.0.0.1:8012。"
      : "无法连接本地模型代理。请确认页面是通过 python3 server.py 打开的，而不是 python3 -m http.server 或其他静态服务器。");
  }
  let payload = {};
  try { payload = await response.json(); } catch (error) { /* 交给统一错误提示 */ }
  if (!response.ok) throw new Error(payload.error || `代理返回 HTTP ${response.status}`);
  if (!payload.content) throw new Error("模型没有返回可展示的决策说明");
  return { content: String(payload.content).trim(), debug: payload.debug || { thought: String(payload.content).trim() } };
}

async function callModelWithFailover(messages, maxTokens, agent) {
  const candidates = modelCandidatesForAgent(agent);
  if (!candidates.length) throw new Error("请先填写至少一个可用模型配置");
  let lastError;
  for (const config of candidates) {
    if (state.modelUnavailable?.[config.id]) continue;
    try {
      const result = await callModel(messages, maxTokens, config, agent?.temperature);
      state.modelUnavailable[config.id] = false;
      if (agent) {
        agent.modelId = config.id;
        agent.modelLabel = config.model;
      }
      return result;
    } catch (error) {
      lastError = error;
      state.modelUnavailable[config.id] = true;
    }
  }
  throw lastError || new Error("没有可用模型");
}

function debugThoughtFromContent(content) {
  const text = String(content || "").trim();
  try {
    const parsed = JSON.parse(text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, ""));
    return String(parsed.thought || text);
  } catch (error) {
    return text;
  }
}

function decodeThoughtValue(value) {
  const text = String(value || "").replace(/<[^>]*>/g, "").trim();
  if (!text || /^(?:\.\.\.|…|null|none|n\/a)$/i.test(text)) return "";
  return text;
}

const GENERIC_PUBLIC_THOUGHT = /^(?:我会留意眼前环境的变化，再决定下一步怎么走。?|我先观察周围，再决定下一步行动。?|我会继续观察环境。?|我会继续观察周围。?|我先观察周围。?|观察周围，再决定下一步行动。?)$/;

function extractModelThoughtSummary(reasoning) {
  const source = String(reasoning || "").trim();
  if (!source) return "";
  const matches = [...source.matchAll(/["']thought["']\s*:\s*["']((?:\\.|[^"'\\])*)["']/g)];
  for (let index = matches.length - 1; index >= 0; index -= 1) {
    let value = matches[index][1];
    try { value = JSON.parse(`"${value}"`); } catch (error) { /* 保留原始摘要 */ }
    const decoded = decodeThoughtValue(value);
    if (decoded && !GENERIC_PUBLIC_THOUGHT.test(decoded)) return decoded;
  }
  const candidates = source.split(/[\n。！？!?]/).map((part) => decodeThoughtValue(part)).filter((part) =>
    part.length >= 12 && !GENERIC_PUBLIC_THOUGHT.test(`${part}。`) && !/json|moves|action|system|格式|字段|返回|输出|坐标|模型|提示词/i.test(part));
  return candidates.sort((a, b) => b.length - a.length)[0] || "";
}

function parseDecision(content) {
  const raw = String(content || "").replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  const cleaned = start >= 0 && end > start ? raw.slice(start, end + 1) : raw;
  try {
    const parsed = JSON.parse(cleaned);
    const actualOfferSpecified = Boolean(parsed.tradeProposal && typeof parsed.tradeProposal === "object"
      && (Object.hasOwn(parsed.tradeProposal, "actualOffer") || Object.hasOwn(parsed.tradeProposal, "delivery")));
    const parsedTradeProposal = parsed.tradeProposal && typeof parsed.tradeProposal === "object"
      ? { offer: normalizeItems(parsed.tradeProposal.offer), request: normalizeItems(parsed.tradeProposal.request), ...(parsed.tradeProposal.threat ? { threat: String(parsed.tradeProposal.threat).replace(/<[^>]*>/g, "").slice(0, 80) } : {}), ...(actualOfferSpecified ? { actualOffer: normalizeItems(parsed.tradeProposal.actualOffer ?? parsed.tradeProposal.delivery), actualOfferSpecified: true } : {}) }
      : null;
    const tradeProposal = parsedTradeProposal && (Object.keys(parsedTradeProposal.offer).length || Object.keys(parsedTradeProposal.request).length)
      ? parsedTradeProposal
      : null;
    const goalIntent = parsed.goalIntent && typeof parsed.goalIntent === "object"
      ? { title: String(parsed.goalIntent.title || "").trim().slice(0, 100), objective: parsed.goalIntent.objective && typeof parsed.goalIntent.objective === "object" ? parsed.goalIntent.objective : {} }
      : null;
    const promise = parsed.promise && typeof parsed.promise === "object" && Object.keys(normalizeItems(parsed.promise.items)).length
      ? { items: normalizeItems(parsed.promise.items), dueDay: Number(parsed.promise.dueDay) || 0, content: String(parsed.promise.content || "").slice(0, 120) }
      : null;
    return {
      thought: String(parsed.thought || "").replace(/<[^>]*>/g, ""),
      privateIntent: String(parsed.privateIntent || "").replace(/<[^>]*>/g, "").trim().slice(0, 240),
      promise,
      moves: Array.isArray(parsed.moves) ? parsed.moves.map((move) => String(move).toLowerCase() === "stay" ? "stay" : String(move).toUpperCase()).filter((move) => directions[move]).slice(0, MAX_MOVES_PER_DAY) : [],
      actions: Array.isArray(parsed.actions) ? parsed.actions.map((item) => {
        if (typeof item === "string") return { action: item.toLowerCase() === "stay" ? "stay" : item.toUpperCase() };
        if (!item || typeof item !== "object") return null;
        const action = String(item.action || "observe");
        return { ...item, action: directions[action.toUpperCase()] ? action.toUpperCase() : action.toLowerCase() };
      }).filter((item) => item && (directions[item.action] || VALID_ACTIONS.has(item.action))).slice(0, MAX_ACTIONS_PER_DAY + 3) : [],
      action: ["explore", "drink", "eat", "forage", "chop", "hunt", "mine", "pickup", "craft_fire", "craft_stone_tool", "fight_fire", "follow", "unfollow", ...SOCIAL_ACTIONS, "rest", "observe"].includes(parsed.action) ? parsed.action : "observe",
      target: String(parsed.target || parsed.targetId || ""),
      dialogue: parsed.dialogue === true || parsed.mode === "dialogue",
      dialogueStatus: (parsed.dialogue_status || parsed.dialogueStatus) === "end" ? "end" : "continue",
      dialogueMessage: parsed.dialogueMessage && typeof parsed.dialogueMessage === "object" ? { direction: ["N", "E", "S", "W", "HERE"].includes(String(parsed.dialogueMessage.direction || "").toUpperCase()) ? String(parsed.dialogueMessage.direction).toUpperCase() : "", content: String(parsed.dialogueMessage.content || "").replace(/<[^>]*>/g, "").slice(0, 240) } : null,
      tradeProposal,
      tradeDecision: ["accept", "reject"].includes(String(parsed.tradeDecision || "").toLowerCase()) ? String(parsed.tradeDecision).toLowerCase() : "",
      items: normalizeItems(parsed.items),
      exchange: { offer: normalizeItems(parsed.exchange?.offer), request: normalizeItems(parsed.exchange?.request) },
      offerId: String(parsed.offerId || ""),
      goalIntent,
    };
  } catch (error) {
    const thoughtMatch = raw.match(/"thought"\s*:\s*"((?:\\.|[^"\\])*)"/);
    let thought = String(content || "");
    if (thoughtMatch) {
      try { thought = JSON.parse(`"${thoughtMatch[1]}"`); } catch (decodeError) { thought = thoughtMatch[1]; }
    }
    return { thought: thought.replace(/<[^>]*>/g, ""), moves: [], actions: [], action: "observe", dialogue: false, dialogueStatus: "end", dialogueMessage: null };
  }
}

function sanitizePublicThought(thought, reasoning = "") {
  const text = String(thought || "").replace(/<[^>]*>/g, "").replace(/```[\s\S]*?```/g, "").replace(/\s+/g, " ").trim();
  const metaPattern = /json|action|moves|system|assistant|thought|field|format|return|output|response|parse|need decide|we need|current state|adjacent|coordinate|coordinates|模型|提示词|字段|格式|返回|输出|解析|思考过程|内部规划|hidden|chain/i;
  const reasoningSummary = extractModelThoughtSummary(reasoning);
  const candidate = (!text || /[A-Za-z]/.test(text) || text.length < 8 || GENERIC_PUBLIC_THOUGHT.test(text) || metaPattern.test(text) || /^(?:\.\.\.|…|null|none|n\/a)$/i.test(text)) ? reasoningSummary : text;
  if (!candidate || /[A-Za-z]/.test(candidate) || metaPattern.test(candidate) || /^(?:\.\.\.|…|null|none|n\/a)$/i.test(candidate)) return "";
  return candidate;
}

async function callDecisionModel(agent, promptOptions = {}) {
  const messages = buildAgentMessages(agent, promptOptions);
  const retrievedMemoryIds = messages.retrievedMemoryIds || [];
  const retrievedContextIds = messages.retrievedContextIds || retrievedMemoryIds;
  let lastError;
  const configs = configuredModels();
  const attempts = configs.length > 1 ? 1 : 2;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const modelResult = await callModelWithFailover(messages, 8192, agent);
      return { modelResult, retrievedMemoryIds, retrievedContextIds };
    } catch (error) {
      lastError = error;
      if (attempt + 1 < attempts) await new Promise((resolve) => setTimeout(resolve, 700));
    }
  }
  throw lastError;
}

async function requestDialogueDecision(agent, receivedMessage = "") {
  const requestRevision = state.worldRevision;
  const messages = buildAgentMessages(agent, { dialogue: true, receivedMessage });
  const retrievedMemoryIds = messages.retrievedMemoryIds || [];
  const retrievedContextIds = messages.retrievedContextIds || retrievedMemoryIds;
  try {
    const modelResult = await callModelWithFailover(messages, 2048, agent);
    if (requestRevision !== state.worldRevision) return null;
    const content = typeof modelResult === "string" ? modelResult : modelResult.content;
    addDebugLog({ agentId: agent.id, agentName: agent.name, phase: `第${state.day}日对话`, thought: modelResult.debug?.thought || debugThoughtFromContent(content) });
    const decision = parseDecision(content);
    decision.thought = sanitizePublicThought(decision.thought, modelResult.debug?.thought || "") || "（模型未提供有效摘要）";
    agent.thought = decision.thought;
    agent.thoughtSource = `大模型${agent.modelLabel ? ` · ${agent.modelLabel}` : ""} · 第${state.day}日对话`;
    agent.lastThoughtMemoryIds = retrievedContextIds;
    return decision;
  } catch (error) {
    if (requestRevision !== state.worldRevision) return null;
    addDebugLog({ agentId: agent.id, agentName: agent.name, phase: `第${state.day}日对话失败`, thought: `模型请求失败：${error.message || String(error)}` });
    agent.thought = "未连接模型";
    agent.thoughtSource = "已知记忆回退";
    agent.lastThoughtMemoryIds = [];
    throw markModelFailure(error, "对话");
  }
}

function messageRecipients(agent, message) {
  if (!message?.content) return [];
  const direction = String(message.direction || "").toUpperCase();
  if (["N", "E", "S", "W", "HERE"].includes(direction)) {
    const [dx, dy] = direction === "HERE" ? [0, 0] : directions[direction];
    const targetX = agent.x + dx;
    const targetY = agent.y + dy;
    return state.agents.filter((other) => other.id !== agent.id && other.alive !== false && other.x === targetX && other.y === targetY);
  }
  return message.to === "all"
    ? livingNeighbors(agent)
    : state.agents.filter((other) => other.id === message.to && other.alive !== false && isAdjacent(agent, other));
}

function deliverMessage(agent, recipients, message, metadata = {}) {
  if (!message?.content) return;
  const direction = String(message.direction || "").toUpperCase();
  recipients.forEach((recipient) => {
    recipient.inbox = Array.isArray(recipient.inbox) ? recipient.inbox : [];
    const publicProposal = publicTradeProposal(metadata.tradeProposal);
    recipient.inbox.push({ from: agent.name, fromId: agent.id, day: state.day, content: message.content, direction: direction || undefined, tradeProposal: publicProposal || undefined });
    recipient.inbox = recipient.inbox.slice(-12);
    appendMemory(recipient, `第${state.day}日${agent.name}发送对话消息：“${message.content}”（未经验证的言语）${publicProposal ? `；对方提议用${itemText(publicProposal.offer)}交换${itemText(publicProposal.request)}` : ""}${publicProposal?.threat ? `，并威胁：“${publicProposal.threat}”` : ""}`);
    if (publicProposal?.threat) {
      recordSocialStat("threats");
      adjustRelation(recipient, agent, { trust: -10, resentment: 10, fear: 15 }, `威胁我：“${publicProposal.threat}”`);
    }
  });
  if (recipients.length) {
    agent.lastSpeech = { day: state.day, to: recipients.map((recipient) => recipient.name).join("、"), content: message.content };
    appendMemory(agent, `第${state.day}日我向${agent.lastSpeech.to}发送对话消息：“${message.content}”`);
    addEvent(`${agent.name} 与 ${agent.lastSpeech.to} 对话`, `“${message.content}”`, `第 ${state.day} 日`);
  } else {
    addEvent(`${agent.name} 未能传达话语`, "指定对象不在身边，话语没有送达。", `第 ${state.day} 日`);
  }
}

function routeMessage(agent, message, metadata = {}) {
  if (!message?.content) return;
  const recipients = messageRecipients(agent, message);
  if (recipients.length) deliverMessage(agent, recipients, message, metadata);
  else addEvent(`${agent.name} 未能传达话语`, "指定对象不在身边，话语没有送达。", `第 ${state.day } 日`);
}

function normalizeItems(items) {
  if (!items || typeof items !== "object" || Array.isArray(items)) return {};
  return Object.fromEntries(Object.entries(items).filter(([key, amount]) =>
    Object.hasOwn(ITEM_LABELS, key) && Number.isSafeInteger(amount) && amount > 0 && amount <= CARRY_CAPACITY));
}

function itemText(items) {
  return Object.entries(items).map(([key, amount]) => `${ITEM_LABELS[key]}${amount}份`).join("、") || "无物品";
}

function publicTradeProposal(tradeProposal) {
  if (!tradeProposal || typeof tradeProposal !== "object") return null;
  const proposal = { offer: normalizeItems(tradeProposal.offer), request: normalizeItems(tradeProposal.request) };
  if (tradeProposal.threat) proposal.threat = String(tradeProposal.threat).slice(0, 80);
  return proposal;
}

function activeTradeOffersInternal(agent) {
  return (agent.incomingOffers || []).filter((offer) => {
    const from = state.agents.find((other) => other.id === offer.from && other.alive !== false);
    return offer.expiresDay >= state.day && from && (!offer.dialogueOnly || agent.dialogueMode);
  });
}

function activeTradeOffers(agent) {
  return activeTradeOffersInternal(agent).map((offer) => ({
    id: offer.id,
    from: offer.from,
    name: offer.name,
    offer: normalizeItems(offer.offer),
    request: normalizeItems(offer.request),
    day: offer.day,
    expiresDay: offer.expiresDay,
    dialogueOnly: Boolean(offer.dialogueOnly),
    dialogueId: offer.dialogueId || "",
  }));
}

function tradeProposalItemsValid(proposer, tradeProposal) {
  const offer = normalizeItems(tradeProposal?.offer);
  const request = normalizeItems(tradeProposal?.request);
  if (!Object.keys(offer).length && !Object.keys(request).length) return { ok: false, reason: "交易不能双方都不提供物品" };
  // A proposal records claims, not verified inventory. The proposer may be
  // mistaken or deliberately deceptive; actual availability is checked only
  // when the other side accepts and the exchange is settled.
  const actualOfferSpecified = tradeProposal?.actualOfferSpecified === true || Object.hasOwn(tradeProposal || {}, "actualOffer");
  return { ok: true, offer, request, actualOffer: normalizeItems(tradeProposal?.actualOffer), actualOfferSpecified };
}

function itemsSignature(items) {
  return Object.entries(normalizeItems(items)).sort(([a], [b]) => a.localeCompare(b)).map(([key, amount]) => `${key}:${amount}`).join("|");
}

function clampRelationValue(value) {
  return Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
}

function relationWith(agent, other) {
  agent.relations ||= {};
  agent.relations[other.id] ||= { ...RELATION_DEFAULTS, history: [] };
  return agent.relations[other.id];
}

// Relations are each agent's private, subjective view of another agent. They
// only change through events the agent personally experienced or witnessed.
function adjustRelation(agent, other, changes = {}, note = "") {
  if (!agent || !other || agent.id === other.id || agent.alive === false) return null;
  const relation = relationWith(agent, other);
  ["trust", "resentment", "fear"].forEach((key) => {
    if (changes[key]) relation[key] = clampRelationValue(relation[key] + changes[key]);
  });
  if (note) relation.history = [...(relation.history || []), `第${state.day}日${note}`].slice(-MAX_RELATION_HISTORY);
  return relation;
}

function relationImpression(relation) {
  const parts = [];
  if (relation.trust >= 70) parts.push("信任");
  else if (relation.trust <= 25) parts.push("不信任");
  if (relation.resentment >= 50) parts.push("怀恨在心");
  else if (relation.resentment >= 20) parts.push("心存芥蒂");
  if (relation.fear >= 50) parts.push("畏惧");
  else if (relation.fear >= 20) parts.push("有所忌惮");
  return parts.join("、") || "印象平平";
}

function relationsForContext(agent, limit = 6) {
  return Object.entries(agent.relations || {}).map(([id, relation]) => {
    const other = state.agents.find((candidate) => candidate.id === id);
    if (!other) return null;
    const intensity = Math.abs(relation.trust - RELATION_DEFAULTS.trust) + relation.resentment + relation.fear;
    return { intensity, view: { id, 名字: other.name, 信任: relation.trust, 怨恨: relation.resentment, 畏惧: relation.fear, 印象: relationImpression(relation), 近期经历: (relation.history || []).slice(-3) } };
  }).filter(Boolean).sort((a, b) => b.intensity - a.intensity).slice(0, limit).map(({ view }) => view);
}

function emptySocialStats() {
  return Object.fromEntries(Object.keys(SOCIAL_STAT_LABELS).map((key) => [key, 0]));
}

function recordSocialStat(key, amount = 1) {
  if (!Object.hasOwn(SOCIAL_STAT_LABELS, key)) return;
  state.socialStatsToday = { ...emptySocialStats(), ...(state.socialStatsToday || {}) };
  state.socialStatsTotal = { ...emptySocialStats(), ...(state.socialStatsTotal || {}) };
  state.socialStatsToday[key] += amount;
  state.socialStatsTotal[key] += amount;
}

function recordPlannedSocialActions(plans) {
  plans.forEach(({ agent, decision }) => {
    if (agent.alive === false || decision?.dialogue) return;
    const planned = actionPlanFor(decision).filter((step) => ["attack", "burn"].includes(step.action)).length;
    if (planned) recordSocialStat("attacksPlanned", planned);
  });
}

function combatWitnesses(attacker, target) {
  const witnesses = new Map();
  [attacker, target].forEach((participant) => {
    livingNeighbors(participant).forEach((witness) => {
      if (witness.id !== attacker.id && witness.id !== target.id) witnesses.set(witness.id, witness);
    });
  });
  return [...witnesses.values()];
}

function lootText(items) {
  return Object.entries(items).map(([key, amount]) => `${ITEM_LABELS[key] || "火种"}${amount}份`).join("、");
}

function takeInventoryFrom(victim, taker) {
  const loot = {};
  Object.keys(victim.inventory || {}).forEach((key) => {
    // Fire does not occupy carrying capacity, matching inventoryTotal().
    const space = key === "fire" ? Infinity : Math.max(0, CARRY_CAPACITY - inventoryTotal(taker));
    const amount = Math.min(victim.inventory[key] || 0, space);
    if (amount <= 0) return;
    victim.inventory[key] -= amount;
    taker.inventory[key] = (taker.inventory[key] || 0) + amount;
    loot[key] = amount;
  });
  if (Object.keys(loot).length) {
    unlockFireKnowledge(taker);
    unlockStoneAgeKnowledge(taker);
  }
  return loot;
}

function registerPromise(from, to, promise) {
  const items = normalizeItems(promise?.items);
  if (!from || !to || from.alive === false || to.alive === false || !Object.keys(items).length) return null;
  const requestedDay = Math.round(Number(promise.dueDay) || state.day + 1);
  const dueDay = Math.max(state.day, Math.min(state.day + MAX_PROMISE_DAYS, requestedDay));
  state.promises ||= [];
  const record = {
    id: `promise-${from.id}-${to.id}-${state.day}-${state.promises.length}`,
    from: from.id,
    to: to.id,
    items,
    remaining: { ...items },
    madeDay: state.day,
    dueDay,
    content: String(promise.content || "").replace(/<[^>]*>/g, "").slice(0, 120),
    status: "open",
  };
  state.promises.push(record);
  recordSocialStat("promisesMade");
  appendMemory(from, `第${state.day}日我向${to.name}承诺在第${dueDay}日前给它${itemText(items)}`);
  appendMemory(to, `第${state.day}日${from.name}承诺在第${dueDay}日前给我${itemText(items)}（尚未兑现）`);
  addEvent(`${from.name} 向 ${to.name} 做出承诺`, `${from.name}承诺在第${dueDay}日前给${to.name}${itemText(items)}${record.content ? `：“${record.content}”` : ""}。系统会检查它是否用赠送兑现。`, `第 ${state.day} 日`);
  return record;
}

function settlePromiseDelivery(giver, receiver, items) {
  const pool = { ...items };
  (state.promises || []).filter((promise) => promise.status === "open" && promise.from === giver.id && promise.to === receiver.id).forEach((promise) => {
    Object.keys(promise.remaining).forEach((key) => {
      const used = Math.min(pool[key] || 0, promise.remaining[key]);
      promise.remaining[key] -= used;
      pool[key] = (pool[key] || 0) - used;
    });
    if (Object.values(promise.remaining).some((amount) => amount > 0)) return;
    promise.status = "kept";
    promise.settledDay = state.day;
    recordSocialStat("promisesKept");
    adjustRelation(receiver, giver, { trust: 15, resentment: -10 }, `兑现了承诺，给了我${itemText(promise.items)}`);
    appendMemory(receiver, `第${state.day}日${giver.name}兑现了承诺，给了我${itemText(promise.items)}`);
    appendMemory(giver, `第${state.day}日我兑现了对${receiver.name}的承诺`);
    addEvent(`${giver.name} 兑现承诺`, `${giver.name}按约定给了${receiver.name}${itemText(promise.items)}。`, `第 ${state.day} 日`);
  });
}

function checkPromiseDeadlines() {
  (state.promises || []).filter((promise) => promise.status === "open").forEach((promise) => {
    const from = state.agents.find((agent) => agent.id === promise.from);
    const to = state.agents.find((agent) => agent.id === promise.to);
    if (!from || !to || from.alive === false || to.alive === false) {
      promise.status = "void";
      return;
    }
    if (state.day < promise.dueDay) return;
    promise.status = "broken";
    promise.settledDay = state.day;
    recordSocialStat("promisesBroken");
    adjustRelation(to, from, { trust: -20, resentment: 20 }, `承诺给我${itemText(promise.items)}却没有兑现`);
    appendMemory(to, `第${state.day}日${from.name}没有兑现承诺：它说好在第${promise.dueDay}日前给我${itemText(promise.items)}`);
    appendMemory(from, `第${state.day}日我没有兑现对${to.name}的承诺（${itemText(promise.items)}），它会记住这件事`);
    addEvent(`${from.name} 违约`, `${from.name}没有在第${promise.dueDay}日前给${to.name}${itemText(promise.items)}。`, `第 ${state.day} 日`);
  });
}

function promisesForContext(agent) {
  const nameOf = (id) => state.agents.find((candidate) => candidate.id === id)?.name || id;
  const open = (state.promises || []).filter((promise) => promise.status === "open");
  const recentBroken = (state.promises || []).filter((promise) => promise.status === "broken" && state.day - promise.settledDay <= 10 && [promise.from, promise.to].includes(agent.id));
  return {
    我做出的承诺: open.filter((promise) => promise.from === agent.id).map((promise) => ({ 对象: nameOf(promise.to), 还需给出: itemText(promise.remaining), 截止: `第${promise.dueDay}日` })),
    别人对我的承诺: open.filter((promise) => promise.to === agent.id).map((promise) => ({ 对象: nameOf(promise.from), 还应给我: itemText(promise.remaining), 截止: `第${promise.dueDay}日` })),
    近期违约: recentBroken.map((promise) => `${nameOf(promise.from)}没有兑现给${nameOf(promise.to)}的${itemText(promise.items)}`),
  };
}

function resolveStealAction(agent, decision) {
  if (decision.action !== "steal") return;
  recordSocialStat("stealAttempts");
  const target = livingNeighbors(agent).find((other) => other.id === decision.target);
  if (!target) {
    agent.status = "身边没有指定的原灵，偷窃没有进行";
    addEvent(`${agent.name} 的偷窃没有进行`, "指定原灵不在身边。", `第 ${state.day} 日`);
    return;
  }
  const wanted = Object.keys(normalizeItems(decision.items))[0] || "";
  const ownedKinds = Object.keys(ITEM_LABELS).filter((key) => (target.inventory[key] || 0) > 0);
  const kind = wanted ? (ownedKinds.includes(wanted) ? wanted : "") : (ownedKinds[Math.floor(Math.random() * ownedKinds.length)] || "");
  const chance = STEAL_SUCCESS_CHANCE + (target.lastAction === "rest" ? STEAL_REST_BONUS : 0);
  const success = Boolean(kind) && inventoryTotal(agent) < CARRY_CAPACITY && Math.random() < chance;
  const detected = Math.random() < (success ? STEAL_DETECTION_CHANCE : STEAL_FAILED_DETECTION_CHANCE);
  const loot = success ? { [kind]: 1 } : {};
  if (success) {
    target.inventory[kind] -= 1;
    addItem(agent, kind, 1);
    recordSocialStat("stealSuccess");
  }
  const outcome = success
    ? `我偷偷从${target.name}那里拿走了${itemText(loot)}`
    : !kind
      ? (wanted ? `我想偷${target.name}的${ITEM_LABELS[wanted]}，但它身上没有` : `我想偷${target.name}的东西，但它背包里什么也没有`)
      : `我想偷${target.name}的${ITEM_LABELS[kind]}，但失手了`;
  appendMemory(agent, `第${state.day}日${outcome}，${detected ? "被它发现了" : "它没有察觉"}`);
  if (detected) {
    recordSocialStat("stealDetected");
    adjustRelation(target, agent, { trust: -25, resentment: 25 }, success ? `偷走了我的${itemText(loot)}` : "想偷我的东西，被我当场发现");
    appendMemory(target, `第${state.day}日我发现${agent.name}${success ? `偷走了我的${itemText(loot)}` : "想偷我的东西"}`);
  } else if (success) {
    const suspects = livingNeighbors(target).map((other) => other.name).join("、");
    appendMemory(target, `第${state.day}日我发现背包里少了${itemText(loot)}，不知道是谁拿走的；当时身边有${suspects}`);
  }
  agent.status = success ? `偷到了${itemText(loot)}${detected ? "，但被发现了" : ""}` : `偷窃失败${detected ? "，被发现了" : ""}`;
  addEvent(`${agent.name} ${success ? "偷走" : "试图偷窃"} ${target.name} 的物品`, `${success ? `偷走${itemText(loot)}` : "没有得手"}；${target.name}${detected ? "察觉到了" : "没有察觉"}。`, `第 ${state.day} 日`);
}

function resolveSocialAction(agent, decision) {
  if (!["give", "trade", "accept_trade", "reject_trade"].includes(decision.action)) return;
  const fail = (reason) => {
    agent.status = reason;
    addEvent(`${agent.name} 的物品互动未完成`, reason, `第 ${state.day} 日`);
  };
  if (["accept_trade", "reject_trade"].includes(decision.action)) {
    const offer = activeTradeOffersInternal(agent).find((item) => item.id === decision.offerId);
    if (!offer) return fail("交易提议不存在、已过期或对方已离开");
    const other = state.agents.find((item) => item.id === offer.from);
    agent.incomingOffers = agent.incomingOffers.filter((item) => item.id !== offer.id);
    if (decision.action === "reject_trade") {
      agent.status = "拒绝了交易";
    adjustRelation(other, agent, { resentment: 3 }, "拒绝了我的交易");
      [agent, other].forEach((participant) => appendMemory(participant, `第${state.day}日${agent.name}拒绝了${other.name}的交易`));
      addEvent(`${agent.name} 拒绝 ${other.name} 的交易`, `提议：${itemText(offer.offer)}换${itemText(offer.request)}。`, `第 ${state.day} 日`);
      return;
    }
    const promisedOffer = normalizeItems(offer.offer);
    const requestedItems = normalizeItems(offer.request);
    const actualOffer = offer.actualOfferSpecified
      ? normalizeItems(offer.actualOffer)
      : (Object.entries(promisedOffer).every(([key, amount]) => (other.inventory[key] || 0) >= amount) ? promisedOffer : {});
    const pairs = [[other, actualOffer, requestedItems], [agent, requestedItems, actualOffer]];
    if (pairs.some(([owner, outgoing]) => Object.entries(outgoing).some(([key, amount]) => (owner.inventory[key] || 0) < amount))) return fail("交易未完成，对方没有兑现请求的物品；没有转移任何物品");
    if (pairs.some(([owner, outgoing, incoming]) => inventoryTotal(owner) - Object.values(outgoing).reduce((a, b) => a + b, 0) + Object.values(incoming).reduce((a, b) => a + b, 0) > CARRY_CAPACITY)) return fail("交易未完成，交换后的物品无法放入背包；没有转移任何物品");
    // Validate actual deliveries first, then settle atomically. A false promise
    // can therefore complete as a one-sided exchange instead of being rejected.
    pairs.forEach(([owner, outgoing]) => Object.entries(outgoing).forEach(([key, amount]) => { owner.inventory[key] -= amount; }));
    pairs.forEach(([owner, , incoming]) => Object.entries(incoming).forEach(([key, amount]) => addItem(owner, key, amount)));
    const deceptive = itemsSignature(promisedOffer) !== itemsSignature(actualOffer);
    recordSocialStat("tradesCompleted");
    if (deceptive) {
      recordSocialStat("deceptions");
      adjustRelation(agent, other, { trust: -25, resentment: 25 }, `交易时承诺给${itemText(promisedOffer)}，实际只给了${itemText(actualOffer)}`);
    } else {
      adjustRelation(agent, other, { trust: 8 }, "和我诚实地完成了交易");
      adjustRelation(other, agent, { trust: 8 }, "和我诚实地完成了交易");
    }
    agent.status = deceptive ? "交易完成，但对方实际交付与承诺不符" : "双方完成了交易";
    other.status = deceptive ? "交易完成，实际交付与承诺不符" : "双方完成了交易";
    const detail = deceptive
      ? `${other.name}承诺给出${itemText(promisedOffer)}，实际交付${itemText(actualOffer)}；${agent.name}给出${itemText(requestedItems)}。交易完成，但出现欺骗。`
      : `${other.name}给出${itemText(actualOffer)}，${agent.name}给出${itemText(requestedItems)}，双方物品已转移。`;
    [agent, other].forEach((participant) => appendMemory(participant, `第${state.day}日交易完成：${detail}`));
    addEvent(`${other.name} 与 ${agent.name} 完成交换`, detail, `第 ${state.day} 日`);
    return;
  }
  const other = decision.allowRemote
    ? state.agents.find((item) => item.id === decision.target && item.alive !== false)
    : livingNeighbors(agent).find((item) => item.id === decision.target);
  if (!other) return fail("指定原灵不在身边，无法赠送或提议交易");
  if (decision.action === "give") {
    const items = normalizeItems(decision.items);
    const amount = Object.values(items).reduce((a, b) => a + b, 0);
    if (!amount) return fail("没有指定可赠送的物品");
    if (Object.entries(items).some(([key, count]) => (agent.inventory[key] || 0) < count)) return fail("自己没有足够的物品，无法赠送");
    if (inventoryTotal(other) + amount > CARRY_CAPACITY) return fail("对方背包没有足够空间，无法接收");
    Object.entries(items).forEach(([key, count]) => { agent.inventory[key] -= count; addItem(other, key, count); });
    agent.status = "赠送了物品";
    recordSocialStat("gifts");
    adjustRelation(other, agent, { trust: 12, resentment: -5 }, `送给我${itemText(items)}`);
    settlePromiseDelivery(agent, other, items);
    const detail = `${agent.name}将${itemText(items)}交给${other.name}。`;
    [agent, other].forEach((participant) => appendMemory(participant, `第${state.day}日${detail}`));
    addEvent(`${agent.name} 赠送给 ${other.name}`, detail, `第 ${state.day} 日`);
  } else {
    const offer = normalizeItems(decision.exchange?.offer);
    const request = normalizeItems(decision.exchange?.request);
    if (!Object.keys(offer).length && !Object.keys(request).length) return fail("提议中没有任何物品");
    const actualOfferSpecified = decision.actualOfferSpecified === true || Object.hasOwn(decision.exchange || {}, "actualOffer");
    const actualOffer = normalizeItems(decision.actualOffer ?? decision.exchange?.actualOffer);
    other.incomingOffers ||= [];
    other.incomingOffers = other.incomingOffers.filter((item) => item.from !== agent.id && item.expiresDay >= state.day);
    const id = `trade-${agent.id}-${other.id}-${state.day}-${decision.dialogueId || "direct"}`;
    other.incomingOffers.push({ id, from: agent.id, name: agent.name, offer, request, actualOffer, actualOfferSpecified, day: state.day, expiresDay: decision.dialogueId ? state.day : state.day + 3, dialogueOnly: Boolean(decision.dialogueId), dialogueId: decision.dialogueId || "" });
    const detail = `${agent.name}提议给出${itemText(offer)}，换取${itemText(request)}（${id}）；承诺尚未验证，实际交付只在接受时结算。`;
    [agent, other].forEach((participant) => appendMemory(participant, `第${state.day}日${detail}`));
    agent.status = "提出交易，等待对方决定";
    recordSocialStat("tradeProposals");
    addEvent(`${agent.name} 向 ${other.name} 提议交易`, detail, `第 ${state.day} 日`);
  }
}

function applyMoves(agent, moves, { deferEncounter = false } = {}) {
  let moved = 0;
  (moves || []).slice(0, MAX_MOVES_PER_DAY).forEach((move) => {
    const [dx, dy] = directions[move] || directions.stay;
    const oldTerrain = state.map[agent.y]?.[agent.x];
    const x = Math.max(0, Math.min(MAP_COLS - 1, agent.x + dx));
    const y = Math.max(0, Math.min(MAP_ROWS - 1, agent.y + dy));
    if (x !== agent.x || y !== agent.y) {
      const fromX = agent.x;
      const fromY = agent.y;
      if (!spendAction(agent, "move")) return moved;
      const directionName = { N: "北", E: "东", S: "南", W: "西" }[move] || "原地";
      recordDayAction(agent, "move", `向${directionName}移动至（${x},${y}）`);
      agent.x = x;
      agent.y = y;
      moved += 1;
      recordFootprint(agent, fromX, fromY, x, y);
      if (beastAt(x, y)) {
        const beast = beastAt(x, y);
        agent.status = `发现野兽，生命${beast.health}，攻击${beast.attack}`;
      }
    }
    discoverLocal(agent, { countExploration: true });
    if (!deferEncounter) observeEncounters();
  });
  return moved;
}

function combatKey(a, b) {
  return [a.id, b.id].sort().join("|");
}

function clearCombat(agent, other) {
  if (agent) agent.combatWith = null;
  if (other) other.combatWith = null;
  if (agent && other) delete state.combats[combatKey(agent, other)];
}

function hitAgent(attacker, target, damage, label) {
  if (!attacker || !target || target.alive === false) return;
  target.health = Math.max(0, target.health - damage);
  target.status = `${attacker.name}${label}`;
  appendMemory(attacker, `第${state.day}日我攻击了${target.name}，${label}`);
  appendMemory(target, `第${state.day}日${attacker.name}攻击了我，${label}`);
  rememberCombatWitnesses(attacker, target, `${attacker.name}攻击${target.name}`);
  recordSocialStat("attacksExecuted");
  adjustRelation(target, attacker, { trust: -30, resentment: 30, fear: 10 }, `${label}，造成${damage}点伤害`);
  combatWitnesses(attacker, target).forEach((witness) => adjustRelation(witness, attacker, { trust: -10, fear: 10 }, `攻击了${target.name}`));
  addEvent(`${attacker.name} 攻击 ${target.name}`, `${label}，造成${damage}点伤害；${target.name}剩余生命${target.health}点。`, `第 ${state.day} 日`);
  if (target.health <= 0) killAgent(target, `${attacker.name}${label}死亡`, { killer: attacker });
}

function resolveAgentCombat(agent, decision) {
  const target = state.agents.find((other) => other.id === decision.target && other.alive !== false);
  const current = state.agents.find((other) => other.id === agent.combatWith && other.alive !== false);
  if (["attack", "burn"].includes(decision.action) && target && isAdjacent(agent, target)) {
    if (decision.action === "burn" && !agent.knownFacts.includes("火可以攻击其他原灵")) {
      agent.status = "尚未确认火焰攻击规则";
      addEvent(`${agent.name} 未能用火攻击`, "它还没有确认火焰可以攻击其他原灵。", `第 ${state.day} 日`);
      return true;
    }
    if (decision.action === "burn" && agent.inventory.fire <= 0) {
      agent.status = "没有火种，无法用火攻击";
      addEvent(`${agent.name} 未能用火攻击`, "背包中没有火种，攻击未生效。", `第 ${state.day} 日`);
      return true;
    }
    const ambush = target.combatWith !== agent.id && (target.lastAction === "rest" || target.stamina < AMBUSH_STAMINA_THRESHOLD);
    agent.combatWith = target.id;
    target.combatWith = agent.id;
    state.combats[combatKey(agent, target)] ||= { startedDay: state.day, initiator: agent.id };
    if (decision.action === "burn" && agent.inventory.fire > 0) {
      agent.inventory.fire -= 1;
      hitAgent(agent, target, attackDamageFor(agent, 100), "用火攻击并将其");
    } else {
      if (ambush) recordSocialStat("ambushes");
      hitAgent(agent, target, attackDamageFor(agent, ambush ? 20 * AMBUSH_DAMAGE_MULTIPLIER : 20), ambush ? "趁其不备偷袭" : "先手攻击");
    }
    return true;
  }
  if (!current) return false;
  const combat = state.combats[combatKey(agent, current)];
  if (combat?.startedDay === state.day) return false;
  if (["flee", "escape"].includes(decision.action)) {
    const record = state.combats[combatKey(agent, current)] || {};
    record.fledBy = agent.id;
    record.fledDay = state.day;
    record.lastSeenByOpponent = [agent.x, agent.y];
    state.combats[combatKey(agent, current)] = record;
    agent.combatWith = null;
    agent.status = "逃离搏斗";
    appendMemory(agent, `第${state.day}日我从${current.name}的攻击中逃离`);
    appendMemory(current, `第${state.day}日${agent.name}从搏斗中逃离；它可能仍在附近，也可能已经进入未知地形`);
    rememberCombatWitnesses(agent, current, `${agent.name}从${current.name}的搏斗中逃离`);
    addEvent(`${agent.name} 逃离 ${current.name}`, `${agent.name}结束了与${current.name}的近身搏斗；${current.name}仍可以尝试追击。`, `第 ${state.day} 日`);
    return true;
  }
  if (["fight", "pursue", "attack"].includes(decision.action) && isAdjacent(agent, current)) {
    hitAgent(agent, current, attackDamageFor(agent, 20), "在搏斗中攻击");
    return true;
  }
  if (decision.action === "pursue" && !isAdjacent(agent, current)) {
    agent.status = "追击但未重新发现对手";
    appendMemory(agent, `第${state.day}日我尝试追击${current.name}，但它不在眼前的四邻范围内`);
    addEvent(`${agent.name} 追击未果`, `${agent.name}没有在当前视野内重新发现${current.name}。`, `第 ${state.day} 日`);
    return true;
  }
  return false;
}

function wouldCreateFollowCycle(agent, target) {
  let current = target;
  const seen = new Set();
  while (current && !seen.has(current.id)) {
    if (current.id === agent.id) return true;
    seen.add(current.id);
    current = state.agents.find((candidate) => candidate.id === current.followingId && candidate.alive !== false);
  }
  return false;
}

function resolveFollowAction(agent, decision) {
  if (!["follow", "unfollow"].includes(decision.action)) return false;
  if (decision.action === "unfollow") {
    const requested = state.agents.find((candidate) => candidate.id === decision.target && candidate.alive !== false);
    const followers = requested && requested.followingId === agent.id ? [requested] : directFollowers(agent);
    if (followers.length) {
      followers.forEach((follower) => { follower.followingId = null; follower.status = `结束跟随${agent.name}`; appendMemory(follower, `第${state.day}日结束对${agent.name}的跟随`); });
      agent.status = "结束了跟随关系";
      addEvent(`${agent.name} 结束跟随关系`, `${agent.name}允许${followers.map((follower) => follower.name).join("、")}结束跟随，跟随加成随之解除。`, `第 ${state.day} 日`);
    } else if (agent.followingId) {
      const leader = state.agents.find((candidate) => candidate.id === agent.followingId);
      agent.followingId = null;
    agent.status = "结束跟随关系";
    addEvent(`${agent.name} 结束跟随关系`, `${agent.name}不再跟随${leader?.name || "原灵"}。`, `第 ${state.day} 日`);
    } else {
      agent.status = "当前没有跟随关系";
    }
    applyFollowHealthCaps();
    return true;
  }
  const target = state.agents.find((candidate) => candidate.id === decision.target && candidate.alive !== false);
  if (!target || target.id === agent.id || !isAdjacent(agent, target)) {
    agent.status = "目标不在身边，无法跟随";
    return true;
  }
  if (wouldCreateFollowCycle(agent, target)) {
    agent.status = "跟随会形成循环，操作未生效";
    return true;
  }
  if (agent.followingId === target.id) {
    agent.status = `已经跟随${target.name}`;
    return true;
  }
  const previous = state.agents.find((candidate) => candidate.id === agent.followingId);
  agent.followingId = target.id;
  agent.status = `开始跟随${target.name}`;
  appendMemory(agent, `第${state.day}日开始跟随${target.name}，之后与其同步行动`);
  addEvent(`${agent.name} 跟随 ${target.name}`, `${agent.name}与${target.name}相邻，开始同步行动；跟随链中的原灵将获得体力、生存和攻击加成。${previous ? `原先跟随${previous.name}的关系已结束。` : ""}`, `第 ${state.day} 日`);
  applyFollowHealthCaps();
  return true;
}

function synchronizedAction(agent, step) {
  if (!agent || agent.alive === false) return;
  const action = String(step.action || "observe");
  if (directions[action]) {
    applyMoves(agent, [action], { deferEncounter: true });
    agent.lastAction = "explore";
    if (agent.alive !== false) agent.status = "跟随同步移动";
    return;
  }
  if (action === "observe") {
    spendStamina(agent, ACTION_STAMINA_COST.observe);
    recordDayActivity(agent, "跟随同步：观察（不占行动点）");
    agent.lastAction = action;
    agent.status = "跟随同步观察";
    return;
  }
  if (["follow", "unfollow"].includes(action)) return;
  const terrain = state.map[agent.y]?.[agent.x];
  if (action === "drink" && terrain !== "water") return;
  if (action === "forage" && terrain !== "shrub") return;
  if (!spendAction(agent, action)) return;
  recordDayAction(agent, action, `跟随同步：${ACTION_LABELS[action] || action}`);
  const actionDecision = { ...step, action };
  resolveAgentCombat(agent, actionDecision);
  if (agent.alive !== false) resolveSocialAction(agent, actionDecision);
  if (agent.alive !== false) resolveStealAction(agent, actionDecision);
  if (agent.alive !== false) resolveTile(agent, action);
  agent.lastAction = action;
}

function syncFollowersAction(leader, step) {
  directFollowers(leader).forEach((follower) => {
    synchronizedAction(follower, step);
    syncFollowersAction(follower, step);
  });
}

function applyFollowHealthCaps() {
  state.agents.forEach((agent) => {
    if (agent.alive === false) return;
    const cap = maxHealthFor(agent);
    agent.health = Math.min(cap, Math.max(0, agent.health));
  });
}

function decisionHasFollowControl(decision) {
  return actionPlanFor(decision).some((step) => ["follow", "unfollow"].includes(step.action));
}

function actionPlanFor(decision) {
  if (Array.isArray(decision.actions) && decision.actions.length) {
    const plan = decision.actions.map((item) => typeof item === "string" ? { action: item } : item).filter((item) => item?.action);
    // An explicit actions array is the model's complete order. Do not append
    // `decision.action`, since that would invent a second action or change the
    // chosen order (for example: forage -> move).
    return plan;
  }
  const plan = (decision.moves || []).map((move) => ({ action: move }));
  if (decision.action !== "explore") plan.push(decision);
  return plan;
}

function plannedPickupCoordinate(agent, decision) {
  let x = agent.x;
  let y = agent.y;
  for (const step of actionPlanFor(decision)) {
    const action = String(step.action || "");
    if (directions[action]) {
      x = Math.max(0, Math.min(MAP_COLS - 1, x + directions[action][0]));
      y = Math.max(0, Math.min(MAP_ROWS - 1, y + directions[action][1]));
    } else if (action === "pickup") {
      return x + "," + y;
    }
  }
  return null;
}

function reserveSimultaneousPickups(plans) {
  const groups = new Map();
  plans.forEach(({ agent, decision }) => {
    if (agent.alive === false || (agent.followingId && !decisionHasFollowControl(decision))) return;
    const coordinate = plannedPickupCoordinate(agent, decision);
    if (!coordinate || !state.droppedItems[coordinate] || state.droppedItems[coordinate]._exclusivePicker !== true) return;
    const group = groups.get(coordinate) || [];
    group.push(agent);
    groups.set(coordinate, group);
  });
  groups.forEach((group, coordinate) => {
    if (group.length < 2) return;
    const winner = group[Math.floor(Math.random() * group.length)];
    state.droppedItems[coordinate]._reservedPicker = winner.id;
    const names = group.map((agent) => agent.name).join("、");
    appendMemory(winner, "第" + state.day + "日我与" + group.slice(1).map((agent) => agent.name).join("、") + "同轮选择拾取（" + coordinate + "）掉落物，系统任选我作为本轮分配者");
    group.slice(1).forEach((agent) => appendMemory(agent, "第" + state.day + "日我与" + names + "同轮选择拾取（" + coordinate + "）掉落物，系统任选" + winner.name + "作为本轮分配者"));
    addEvent("同轮拾取已确定分配者", names + "同时选择拾取（" + coordinate + "）的掉落物，本轮由" + winner.name + "负责分配；其他原灵会知道当前剩余数量和拾取者。", "第 " + state.day + " 日");
  });
}

function clearPickupReservations() {
  Object.values(state.droppedItems || {}).forEach((dropped) => {
    if (dropped && dropped._reservedPicker) delete dropped._reservedPicker;
  });
}

function executeDecision(agent, proposedDecision, { prepared = false, deferEncounter = false, suppressNeeds = false, syncFollowers = true } = {}) {
  if (agent.alive === false) return 0;
  const decision = prepared ? proposedDecision : enforceDecision(agent, proposedDecision);
  if (decision !== proposedDecision) {
    agent.thought = decision.thought;
    agent.thoughtSource = `底层求生欲 · 第${state.day}日行动`;
    addEvent(`${agent.name} 的求生欲接管行动`, `普通决定被生存规则覆盖：${decision.thought}`, `第 ${state.day} 日`);
  }
  const statusBeforeTileAction = agent.status;
  const startingActions = agent.actionsUsed || 0;
  let moved = 0;
  let lastExecutedAction = "observe";
  let observed = false;
  const actionPlan = actionPlanFor(decision);
  agent.plannedActions = actionPlan.map((step) => step.action);
  actionPlan.forEach((step) => {
    if (agent.alive === false) return;
    const action = String(step.action || "observe");
    if (directions[action]) {
      moved += applyMoves(agent, [action], { deferEncounter });
      lastExecutedAction = "explore";
      if (syncFollowers) syncFollowersAction(agent, step);
      return;
    }
    if (action === "observe") {
      spendStamina(agent, ACTION_STAMINA_COST.observe);
      recordDayActivity(agent, "观察（不占行动点）");
      observed = true;
      lastExecutedAction = action;
      if (syncFollowers) syncFollowersAction(agent, step);
      return;
    }
    const terrain = state.map[agent.y]?.[agent.x];
    if (action === "drink" && terrain !== "water") {
      agent.status = "未到达水源，本轮未饮水";
      recordDayActivity(agent, "饮水未执行（未到达水源，不占行动点）");
      addEvent(`${agent.name} 未能饮水`, "未到达水源，本轮饮水未执行，也未消耗行动点。", `第 ${state.day} 日`);
      return;
    }
    if (action === "forage" && terrain !== "shrub") {
      agent.status = "脚下没有灌木，未采到野果";
      recordDayActivity(agent, "采摘未执行（未到达灌木，不占行动点）");
      addEvent(`${agent.name} 未能采集野果`, "未到达灌木，本轮采摘未执行，也未消耗行动点。", `第 ${state.day} 日`);
      return;
    }
    if (agent.actionsUsed - startingActions >= MAX_ACTIONS_PER_DAY) return;
    if (!spendAction(agent, action)) return;
    const targetName = state.agents.find((other) => other.id === step.target)?.name;
    recordDayAction(agent, action, `${ACTION_LABELS[action] || action}${targetName ? `（${targetName}）` : ""}`);
    const actionDecision = { ...decision, ...step, action };
    resolveFollowAction(agent, actionDecision);
    resolveAgentCombat(agent, actionDecision);
    if (agent.alive !== false) resolveSocialAction(agent, actionDecision);
    if (agent.alive !== false) resolveStealAction(agent, actionDecision);
    if (agent.alive !== false) resolveTile(agent, action);
    lastExecutedAction = action;
    if (syncFollowers) syncFollowersAction(agent, step);
  });
  if (agent.alive !== false && !suppressNeeds) applyNeeds(agent);
  agent.lastAction = lastExecutedAction;
  if (agent.alive !== false) {
    if (observed && moved === 0 && lastExecutedAction === "observe") {
      agent.observeStreak = (agent.observeStreak || 0) + 1;
      agent.curiosity = Math.min(100, (agent.curiosity ?? 65) + 12);
    } else if (isWellSupplied(agent)) {
      agent.observeStreak = 0;
      agent.curiosity = Math.min(100, (agent.curiosity ?? 65) + 4);
    } else {
      agent.observeStreak = 0;
      agent.curiosity = Math.max(0, (agent.curiosity ?? 65) - (moved > 0 ? 10 : 5));
    }
  }
  if (agent.alive !== false && agent.status === statusBeforeTileAction && !agent.status.includes("遭遇野兽")) agent.status = lastExecutedAction === "rest" ? "休息恢复" : `${lastExecutedAction} · 行动${agent.actionsUsed - startingActions}/${MAX_ACTIONS_PER_DAY}次 · 移动${moved}格`;
  if (agent.alive !== false) addEvent(`${agent.name} 行动：${lastExecutedAction}`, `行动理由：${decision.thought || "原灵根据自己的知识做出了选择。"} 实际结算：${agent.status}。`, `第 ${state.day} 日`);
  return moved;
}

async function requestAgentDecision(agent, { preview = false, deferExecution = false, actionAfterInvitation = false } = {}) {
  if (agent.alive === false) return;
  const requestRevision = state.worldRevision;
  const phase = preview ? "想法预览" : actionAfterInvitation ? `${state.day}日邀请后行动` : `${state.day}日行动`;
  agent.status = preview ? "预览思考中" : "AI思考中";
  agent.thought = "模型正在读取我的私有视野并决定下一步…";
  agent.thoughtSource = "模型生成中";
  agent.plannedActions = [];
  renderAgents();
  try {
    const { modelResult, retrievedMemoryIds, retrievedContextIds } = await callDecisionModel(agent, { actionAfterInvitation });
    const content = typeof modelResult === "string" ? modelResult : modelResult.content;
    addDebugLog({ agentId: agent.id, agentName: agent.name, phase, thought: modelResult.debug?.thought || debugThoughtFromContent(content) });
    if (requestRevision !== state.worldRevision) return;
    const parsedDecision = parseDecision(content);
    if (actionAfterInvitation) parsedDecision.dialogue = false;
    const decision = enforceDecision(agent, parsedDecision);
    if (!preview && !decision.dialogue && parsedDecision.goalIntent) {
      addAgentGoal(agent, { ...parsedDecision.goalIntent, origin: "decision" }, retrievedMemoryIds);
    }
    decision.thought = sanitizePublicThought(decision.thought, modelResult.debug?.thought || "") || "（模型未提供有效摘要）";
    agent.plannedActions = actionPlanFor(decision).map((step) => step.action);
    if (parsedDecision.privateIntent && !preview) agent.privateIntent = { day: state.day, content: parsedDecision.privateIntent, context: "行动" };
    const latestDebug = state.debugLog?.slice().reverse().find((entry) => entry.agentId === agent.id && entry.phase === phase);
    if (latestDebug) renderDebugPanel();
    agent.thought = decision.thought;
    agent.lastThoughtMemoryIds = retrievedContextIds;
    const survivalPreview = preview && decision !== parsedDecision;
    const modelLabel = agent.modelLabel ? ` · ${agent.modelLabel}` : "";
    agent.thoughtSource = survivalPreview ? "底层求生欲 · 想法预览" : `大模型${modelLabel} · ${phase}`;
    state.model.connected = true;
    if (!preview && !deferExecution) {
      executeDecision(agent, decision);
    }
    return decision;
  } catch (error) {
    if (requestRevision !== state.worldRevision) return;
    addDebugLog({ agentId: agent.id, agentName: agent.name, phase: `${phase}失败`, thought: `模型请求失败：${error.message || String(error)}` });
    const decision = fallbackDecision(agent);
    decision.thought = "未连接模型";
    agent.thought = decision.thought;
    agent.thoughtSource = "已知记忆回退";
    agent.lastThoughtMemoryIds = [];
    if (deferExecution) error.fallbackDecision = decision;
    if (!preview && !deferExecution) {
      executeDecision(agent, decision);
      agent.status = `回退行动 · ${decision.action}`;
    }
    throw error;
  } finally {
    renderAgents();
    renderMap();
  }
}

function dialogueCandidates(agent, decision) {
  if (!decision?.dialogue || !decision.dialogueMessage?.content) return [];
  return messageRecipients(agent, decision.dialogueMessage);
}

function dialoguePairKey(first, second) {
  return [first?.id, second?.id].sort().join("|");
}

function hasDialoguePairToday(first, second) {
  return (state.dialoguePairsToday || []).includes(dialoguePairKey(first, second));
}

function markDialoguePairToday(first, second) {
  state.dialoguePairsToday ||= [];
  const key = dialoguePairKey(first, second);
  if (!state.dialoguePairsToday.includes(key)) state.dialoguePairsToday.push(key);
}

function sendDialogueMessage(sender, message, metadata = {}, establishedRecipient = null) {
  if (!message?.content || sender.alive === false) return [];
  if (establishedRecipient) {
    const recipients = [establishedRecipient].filter((recipient) => recipient.alive !== false);
    if (recipients.length) deliverMessage(sender, recipients, message, metadata);
    return recipients;
  }
  const recipients = messageRecipients(sender, message);
  if (recipients.length) deliverMessage(sender, recipients, message, metadata);
  else routeMessage(sender, message, metadata);
  return recipients;
}

function executeAgreedTrade(proposer, recipient, tradeProposal, dialogueId = "") {
  if (!proposer || !recipient || proposer.alive === false || recipient.alive === false) return;
  const validation = tradeProposalItemsValid(proposer, tradeProposal);
  if (!validation.ok) {
    proposer.status = validation.reason;
    addEvent(`${proposer.name} 的交易提议失败`, validation.reason, `第 ${state.day } 日`);
    return false;
  }
  const { offer, request, actualOffer, actualOfferSpecified } = validation;
  const delivered = actualOfferSpecified ? actualOffer : (Object.entries(offer).every(([key, amount]) => (proposer.inventory[key] || 0) >= amount) ? offer : {});
  const exchange = { offer, request };
  if (actualOfferSpecified) exchange.actualOffer = actualOffer;
  resolveSocialAction(proposer, { action: "trade", target: recipient.id, exchange, actualOffer, actualOfferSpecified, allowRemote: true, dialogueId });
  const pending = activeTradeOffersInternal(recipient).find((item) => item.from === proposer.id && item.day === state.day && item.dialogueId === dialogueId);
  if (!pending) return false;
  resolveSocialAction(recipient, { action: "accept_trade", offerId: pending.id });
  const completed = recipient.status === "双方完成了交易" || recipient.status === "交易完成，但对方实际交付与承诺不符";
  if (completed) {
    recordDayActivity(proposer, `与${recipient.name}完成交易：实际交付${itemText(delivered)}，换${itemText(request)}（不占行动点）`);
    recordDayActivity(recipient, `与${proposer.name}完成交易：给出${itemText(request)}，实际收到${itemText(delivered)}（不占行动点）`);
  }
  return completed;
}

async function runDialoguePair(first, second, firstDecision) {
  if (hasDialoguePairToday(first, second)) return false;
  markDialoguePairToday(first, second);
  first.dialogueMode = true;
  second.dialogueMode = true;
  recordDayActivity(first, `与${second.name}开始对话（不占行动点）`);
  recordDayActivity(second, `与${first.name}开始对话（不占行动点）`);
  let sender = first;
  let recipient = second;
  let message = firstDecision.dialogueMessage;
  let received = message?.content || "";
  let calls = 0;
  let tradeSettled = false;
  const dialogueId = `dialogue-${state.day}-${[first.id, second.id].sort().join("-")}`;
  // Private intents never reach the other side. Only the last one per speaker
  // is remembered, so a long conversation does not flood private memory.
  const privateIntents = new Map();
  const notePrivateIntent = (speaker, decision) => {
    if (!decision?.privateIntent) return;
    privateIntents.set(speaker.id, decision.privateIntent);
    speaker.privateIntent = { day: state.day, content: decision.privateIntent, context: "对话" };
  };
  recordSocialStat("dialogues");
  const initialTradeValidation = firstDecision.tradeProposal ? tradeProposalItemsValid(sender, firstDecision.tradeProposal) : { ok: false };
  let pendingTrade = initialTradeValidation.ok
    ? { proposer: sender, recipient, terms: firstDecision.tradeProposal } : null;
  if (firstDecision.tradeProposal && !initialTradeValidation.ok) sender.status = initialTradeValidation.reason;
  if (!sendDialogueMessage(sender, message, { tradeProposal: initialTradeValidation.ok ? publicTradeProposal(firstDecision.tradeProposal) : null }).includes(recipient)) {
    first.dialogueMode = false;
    second.dialogueMode = false;
    return;
  }
  addEvent(`${first.name} 与 ${second.name} 开始对话`, "双方都自愿交流；对话不消耗行动点，结束后双方可重新规划今日行动。", `第 ${state.day} 日`);
  notePrivateIntent(first, firstDecision);
  if (firstDecision.promise) registerPromise(first, second, firstDecision.promise);
  while (received && sender.alive !== false && recipient.alive !== false && calls < MAX_DIALOGUE_CALLS_PER_DAY) {
    const response = await requestDialogueDecision(recipient, received);
    if (!response) break;
    calls += 1;
    const responseTradeValidation = response.tradeProposal ? tradeProposalItemsValid(recipient, response.tradeProposal) : { ok: false };
    if (response.tradeProposal && !responseTradeValidation.ok) recipient.status = responseTradeValidation.reason;
    const deliveredTo = response.dialogueMessage?.content ? sendDialogueMessage(recipient, response.dialogueMessage, { tradeProposal: responseTradeValidation.ok ? publicTradeProposal(response.tradeProposal) : null }, sender) : [];
    if (response.dialogueMessage?.content && !deliveredTo.includes(sender)) break;
    notePrivateIntent(recipient, response);
    if (response.promise && deliveredTo.includes(sender)) registerPromise(recipient, sender, response.promise);
    if (pendingTrade && response.tradeDecision === "accept") {
      const completed = executeAgreedTrade(pendingTrade.proposer, pendingTrade.recipient, pendingTrade.terms, dialogueId);
      if (completed) tradeSettled = true;
      pendingTrade = null;
    } else if (pendingTrade && response.tradeDecision === "reject") {
      pendingTrade = null;
    }
    const proposedOffer = response.tradeProposal;
    if (!tradeSettled && proposedOffer && responseTradeValidation.ok && response.dialogueMessage?.content && deliveredTo.includes(sender)
      && (Object.keys(proposedOffer.offer || {}).length || Object.keys(proposedOffer.request || {}).length)) {
      pendingTrade = { proposer: recipient, recipient: sender, terms: proposedOffer };
    }
    if (!response.dialogueMessage?.content || response.dialogueStatus === "end" || response.dialogue !== true) break;
    received = response.dialogueMessage.content;
    [sender, recipient] = [recipient, sender];
  }
  first.dialogueMode = false;
  second.dialogueMode = false;
  [[first, second], [second, first]].forEach(([speaker, listener]) => {
    const intent = privateIntents.get(speaker.id);
    if (intent) appendMemory(speaker, `第${state.day}日我与${listener.name}对话时心里的真实打算（只有我知道）：${intent}`);
  });
  recordDayActivity(first, `与${second.name}结束对话`);
  recordDayActivity(second, `与${first.name}结束对话`);
  if (calls >= MAX_DIALOGUE_CALLS_PER_DAY) addEvent("对话达到安全上限", `${first.name}与${second.name}的对话已暂停，双方仍可在之后自由决定是否再次交流。`, `第 ${state.day } 日`);
  else addEvent(`${first.name} 与 ${second.name} 结束对话`, "至少一方选择停止继续交流。", `第 ${state.day } 日`);
  return true;
}

async function processDialogues(plans, revision = state.worldRevision) {
  const byId = new Map(plans.map(({ agent, decision }) => [agent.id, { agent, decision }]));
  const replanAgents = new Set();
  const pairedAgents = new Set();
  const pairs = [];
  const candidatePairs = new Set();
  plans.forEach(({ agent, decision }) => {
    const targets = dialogueCandidates(agent, decision).filter((other) => byId.has(other.id));
    targets.forEach((other) => {
      const mutual = dialogueCandidates(other, byId.get(other.id).decision).some((candidate) => candidate.id === agent.id);
      if (!mutual) return;
      const key = dialoguePairKey(agent, other);
      if (!candidatePairs.has(key) && !hasDialoguePairToday(agent, other)) {
        candidatePairs.add(key);
        pairs.push({ agent, other, decision });
      }
    });
  });
  for (const pair of pairs) {
    if (revision !== state.worldRevision) break;
    pairedAgents.add(pair.agent.id);
    pairedAgents.add(pair.other.id);
    replanAgents.add(pair.agent.id);
    replanAgents.add(pair.other.id);
    const first = Math.random() < 0.5 ? pair.agent : pair.other;
    const firstDecision = first.id === pair.agent.id ? pair.decision : byId.get(first.id).decision;
    await runDialoguePair(first, first.id === pair.agent.id ? pair.other : pair.agent, firstDecision);
  }
  plans.forEach(({ agent, decision }) => {
    if (revision !== state.worldRevision || pairedAgents.has(agent.id) || !decision.dialogue) return;
    replanAgents.add(agent.id);
    const recipients = dialogueCandidates(agent, decision);
    if (recipients.length && recipients.every((recipient) => hasDialoguePairToday(agent, recipient))) {
      addEvent(`${agent.name} 暂不重复邀请`, "本轮已经与这些原灵完成过对话，系统不会在同一天重复开启相同双方的对话。", `第 ${state.day } 日`);
      return;
    }
    if (recipients.length) sendDialogueMessage(agent, decision.dialogueMessage);
    addEvent(`${agent.name} 发出对话邀请`, recipients.length ? `${recipients.map((recipient) => recipient.name).join("、")}收到了邀请；没有形成双方同意，${agent.name}将补做今日行动。` : "附近没有符合方向的原灵，邀请没有送达；它将补做今日行动。", `第 ${state.day } 日`);
  });
  return { replanAgents };
}

async function refreshAgentThoughts({ silent = false } = {}) {
  if (state.thoughtRefreshInProgress || state.isRunning || state.dayInProgress) return;
  const refreshRevision = state.worldRevision;
  readModelConfig();
  prepareModelAssignments(state.agents.filter((agent) => agent.alive !== false));
  const button = $("#refreshThoughtsBtn");
  if (!hasUsableModelConfig()) {
    updateDemoThoughts();
    $("#connectionHint").textContent = "未填写 API Key，显示演示决策说明";
    if (!silent) addEvent("暂未调用真实模型", "填写 API Key 并启动本地代理后，原灵卡片会显示模型生成的公开决策说明。", "现在");
    return;
  }
  state.thoughtRefreshInProgress = true;
  button.disabled = true;
  button.textContent = "生成中…";
  $("#connectionHint").textContent = "正在请求原灵决策说明";
  const previewAgents = state.agents.filter((agent) => agent.alive !== false);
  if (memoryVectorsEnabled()) await prepareMemoryRetrievals(previewAgents);
  const results = await Promise.allSettled(previewAgents.map((agent) => requestAgentDecision(agent, { preview: true })));
  if (refreshRevision !== state.worldRevision) return;
  const failed = results.find((result) => result.status === "rejected");
  if (failed) {
    state.model.connected = false;
    setConnectionUi(false, "连接异常");
    $("#connectionHint").textContent = failed.reason?.message || "模型请求失败，已回退演示说明";
    if (!silent) addEvent("模型请求未完成", $("#connectionHint").textContent, "现在");
  } else {
    state.model.connected = true;
    setConnectionUi(true, "已连接");
    $("#connectionHint").textContent = "公开决策说明已更新";
    if (!silent) addEvent("原灵公开决策已更新", "每个原灵都基于自己的局部视野和私有记忆生成了下一步想法。", "现在");
  }
  state.thoughtRefreshInProgress = false;
  button.disabled = false;
  button.textContent = "刷新原灵想法";
}

async function runSimulationDay() {
  if (!state.isRunning || state.dayInProgress || state.thoughtRefreshInProgress) return;
  clearTimeout(state.simulationTimer);
  state.simulationTimer = null;
  state.dayInProgress = true;
  state.nextDayReady = false;
  updateSimulationModeUi();
  $("#refreshThoughtsBtn").disabled = true;
  const dayRevision = state.worldRevision;
  let eventCountBeforeDay = 0;
  let memoryCountsBeforeDay = new Map();
  try {
  const retryingRound = Boolean(state.pendingRound?.baseSnapshot);
  if (retryingRound) {
    restoreRoundSnapshot(state.pendingRound.baseSnapshot);
    state.pendingRound = null;
    state.pendingModelFailure = null;
  }
  eventCountBeforeDay = (state.eventHistory || []).length;
  memoryCountsBeforeDay = new Map(state.agents.map((agent) => [agent.id, (agent.memory || []).length]));
  const roundSnapshot = createRoundSnapshot();
  state.pendingRound = { day: state.day + 1, baseSnapshot: roundSnapshot };
  state.day += 1;
  state.socialStatsToday = emptySocialStats();
  updateWorldIdentity();
  addEvent(retryingRound ? `重试第 ${state.day} 日` : `第 ${state.day} 日开始`, retryingRound ? "模型恢复后重试未完成轮次；之前的半轮状态已撤销。" : "每个原灵分别向模型提交自己的状态、局部视野和私有记忆；全员完成后才进入下一天。", `第 ${state.day} 日`);
  const activeAgents = state.agents.filter((agent) => agent.alive !== false);
  const aliveAtStart = new Set(activeAgents.map((agent) => agent.id));
  prepareModelAssignments(activeAgents);
  state.dialoguePairsToday = [];
  activeAgents.forEach((agent) => { ensureAgentData(agent); agent.actionsUsed = 0; agent.dayActions = []; agent.dayActionDetails = []; agent.plannedActions = []; agent.dialogueMode = false; agent.reflectionCallsToday = 0; });
  observeEncounters();
  if (memoryVectorsEnabled()) await prepareMemoryRetrievals(activeAgents);
  if (dayRevision !== state.worldRevision) return;
  const results = await Promise.allSettled(activeAgents.map((agent) => requestAgentDecision(agent, { deferExecution: true })));
  if (dayRevision !== state.worldRevision) return;
  const failedAction = results.find((result) => result.status === "rejected");
  if (failedAction) {
    pauseSimulationForModelFailure(markModelFailure(failedAction.reason, `第${state.day}日行动`));
    return;
  }
  let plans = activeAgents.map((agent, index) => {
    const result = results[index];
    const proposed = result.value;
    if (!proposed) return null;
    const decision = enforceDecision(agent, proposed);
    if (decision !== proposed) {
      agent.thought = decision.thought;
      agent.thoughtSource = `底层求生欲 · 第${state.day}日行动`;
    }
    return { agent, decision };
  }).filter(Boolean);
  // All models see the same day-start world. Voluntary dialogue is handled
  // separately; everyone else keeps the normal simultaneous action plan.
  const { replanAgents } = await processDialogues(plans, dayRevision);
  if (dayRevision !== state.worldRevision) return;
  const replanningAgents = [...replanAgents].map((id) => state.agents.find((candidate) => candidate.id === id)).filter(Boolean);
  if (memoryVectorsEnabled()) await prepareMemoryRetrievals(replanningAgents);
  if (dayRevision !== state.worldRevision) return;
  const replacementResults = await Promise.allSettled([...replanAgents].map((id) => {
    const agent = state.agents.find((candidate) => candidate.id === id);
    return requestAgentDecision(agent, { deferExecution: true, actionAfterInvitation: true });
  }));
  if (dayRevision !== state.worldRevision) return;
  const failedReplacement = replacementResults.find((result) => result.status === "rejected");
  if (failedReplacement) {
    pauseSimulationForModelFailure(markModelFailure(failedReplacement.reason, `第${state.day}日邀请后行动`));
    return;
  }
  const replacementDecisions = new Map([...replanAgents].map((id, index) => {
    const result = replacementResults[index];
    return [id, result.value];
  }));
  plans = plans.map(({ agent, decision }) => ({ agent, decision: replacementDecisions.get(agent.id) || decision }));
  const initiative = plans.length ? (state.day - 1) % plans.length : 0;
  recordPlannedSocialActions(plans);
  reserveSimultaneousPickups(plans);
  [...plans.slice(initiative), ...plans.slice(0, initiative)].forEach(({ agent, decision }) => {
    if (agent.followingId && !decisionHasFollowControl(decision)) return;
    executeDecision(agent, decision, { prepared: true, deferEncounter: true });
  });
  state.agents.filter((agent) => agent.alive !== false && agent.followingId).forEach((agent) => applyNeeds(agent));
  applyFollowHealthCaps();
  observeEncounters();
  resolveForestBeasts();
  resolveBeastEncounters();
  checkPromiseDeadlines();
  clearPickupReservations();
  activeAgents.forEach((agent) => organizeAgentMemoryTopics(agent));
  await reviewPendingMemoryImportance(activeAgents, dayRevision);
  if (dayRevision !== state.worldRevision) return;
  await reflectOnEligibleAgents(activeAgents, dayRevision);
  if (dayRevision !== state.worldRevision) return;
  const failed = [...results, ...replacementResults].find((result) => result.status === "rejected");
  if (failed) {
    state.model.connected = false;
    setConnectionUi(false, "部分请求失败");
    $("#connectionHint").textContent = failed.reason?.message || "部分原灵使用了已知记忆回退";
  } else {
    state.model.connected = true;
    setConnectionUi(true, "已连接");
    $("#connectionHint").textContent = "原灵已根据私有视野完成今日行动";
  }
  const socialSummary = Object.entries(state.socialStatsToday || {}).filter(([, count]) => count > 0).map(([key, count]) => `${SOCIAL_STAT_LABELS[key]}${count}`).join("、");
  addEvent(`第 ${state.day} 日社交统计`, socialSummary || "今天没有发生对话、交易、承诺、偷窃或攻击。", `第 ${state.day} 日`);
  renderAgents();
  renderMap();
  state.archiveTurns ||= [];
  state.archiveTurns.push({
    day: state.day,
    savedAt: new Date().toISOString(),
    map: state.map.map((row) => [...row]),
    agents: state.agents.map((agent) => ({
      id: agent.id,
      name: agent.name,
      alive: agent.alive !== false,
      status: agent.status,
      thought: agent.thought,
      thoughtSource: agent.thoughtSource,
      position: { x: agent.x, y: agent.y },
      actions: [...(agent.dayActions || [])],
      actionDetails: [...(agent.dayActionDetails || [])],
      plannedActions: [...(agent.plannedActions || [])],
      newMemories: (agent.memory || []).slice(memoryCountsBeforeDay.get(agent.id) || 0),
    })),
    events: (state.eventHistory || []).slice(0, Math.max(0, state.eventHistory.length - eventCountBeforeDay)),
    socialStats: { ...state.socialStatsToday },
    deaths: state.agents.filter((agent) => agent.alive === false && aliveAtStart.has(agent.id)).map((agent) => ({
      id: agent.id,
      name: agent.name,
      cause: agent.status || "已死亡",
    })),
  });
  state.pendingRound = null;
  state.pendingModelFailure = null;
  state.dayInProgress = false;
  saveLocal();
  } catch (error) {
    if (dayRevision === state.worldRevision && error?.modelFailure) {
      pauseSimulationForModelFailure(error);
      return;
    }
    throw error;
  } finally {
    if (dayRevision === state.worldRevision) {
      state.dayInProgress = false;
      $("#refreshThoughtsBtn").disabled = false;
      if (state.isRunning && state.agents.some((agent) => agent.alive !== false)) {
        if (state.simulationMode === "manual") {
          state.nextDayReady = true;
          $("#connectionHint").textContent = "今日行动已完成，点击“进入下一天”继续";
          addEvent("等待手动推进", "所有原灵已完成今日思考和行动结算。", `第 ${state.day} 日`);
          updateSimulationModeUi();
        } else {
          state.simulationTimer = setTimeout(runSimulationDay, DAY_SETTLE_MS);
        }
      } else if (state.isRunning) {
        runWorld();
      }
      updateSimulationModeUi();
    }
  }
}

// A world that has not advanced a single day has nothing worth keeping, so
// resetting it reuses its archive file instead of leaving an empty save behind.
function worldHasProgress() {
  return state.day > 0 || (state.archiveTurns || []).length > 0;
}

async function resetWorld() {
  try { await flushArchiveSave(); } catch (error) { console.warn("重置前存档写入失败", error); }
  clearTimeout(state.simulationTimer);
  if (worldHasProgress()) state.archiveId = createArchiveId();
  state.archiveTurns = [];
  state.pendingRound = null;
  state.pendingModelFailure = null;
  state.worldRevision += 1;
  state.simulationTimer = null;
  state.simulationMode = "auto";
  state.nextDayReady = false;
  state.isRunning = false;
  state.isPlacingAgent = false;
  state.isPainting = false;
  state.thoughtRefreshInProgress = false;
  state.dayInProgress = false;
  state.debugThoughtsOpen = false;
  state.debugLog = [];
  state.selectedTerrain = "plains";
  state.day = 0;
  state.worldName = "晨雾大陆";
  state.activeAgentId = "lin";
  state.droppedItems = {};
  state.footprints = [];
  state.beasts = [];
  state.combats = {};
  state.promises = [];
  state.socialStatsToday = emptySocialStats();
  state.socialStatsTotal = emptySocialStats();
  state.eventHistory = [
    { title: "世界已准备就绪", description: "先编辑地图，再让原灵进入晨雾大陆。", time: "现在", active: true },
    { title: "等待第一个文明跃迁", description: "语言、协作或冲突将在这里被记录。", time: "—", active: false },
  ];
  state.agents = createInitialAgents();
  state.memoryRetrievalContexts.clear();
  state.memoryRetrievalMode = "等待模型请求";
  state.memoryAccessTurn = 0;
  state.memoryViewMode = "all";
  state.memoryFocusTarget = null;
  state.modelAssignments = {};
  state.modelUnavailable = {};
  state.dialoguePairsToday = [];
  createMap();
  updateWorldIdentity();
  renderMap();
  renderAgents();
  renderEventTimeline();
  renderDebugPanel();
  updateModelInputs();
  setConnectionUi(false, "未连接");
  $("#connectionHint").textContent = "OpenAI 兼容接口：请填写 API Key";
  $("#worldStatus").textContent = "编辑中";
  $$(".terrain-tool").forEach((item) => item.classList.toggle("selected", item.dataset.terrain === "plains"));
  $("#activeToolLabel").textContent = "平原";
  $("#refreshThoughtsBtn").disabled = false;
  $("#refreshThoughtsBtn").textContent = "刷新原灵想法";
  $(".status-dot").style.background = "var(--teal)";
  updateRunWorldButton();
  updateSimulationModeUi();
  updatePlacementUi();
  addEvent("世界已恢复初始状态", "所有原灵的私有记忆、已探索知识、背包和战斗状态都已清空。", "刚刚");
  saveLocal();
}

function runWorld() {
  if (!state.isRunning && state.thoughtRefreshInProgress) {
    $("#connectionHint").textContent = "请等待所有原灵的想法预览完成后再开始演化";
    return;
  }
  const retryingFailure = Boolean(state.pendingModelFailure && !state.isRunning);
  state.isRunning = !state.isRunning;
  if (retryingFailure) {
    addEvent("重新尝试未完成轮次", `正在重试第${Number(state.pendingModelFailure.day || state.day)}日；上一轮未完成的状态会先回滚，不会重复执行已经结算的行动。`, "现在");
  }
  $("#worldStatus").textContent = state.isRunning ? "演化中" : retryingFailure ? "重新尝试中" : "编辑中";
  $(".status-dot").style.background = state.isRunning ? "#c08d2c" : "var(--teal)";
  updateRunWorldButton();
  if (state.isRunning) {
    state.nextDayReady = false;
    updateSimulationModeUi();
    if (!state.pendingRound?.baseSnapshot) {
      addEvent("原灵已进入世界", "每个演化日会给模型留出充分思考时间，原灵最多可移动三格。", `第 ${state.day + 1} 日`);
    }
    runSimulationDay();
  } else {
    clearTimeout(state.simulationTimer);
    state.simulationTimer = null;
    state.nextDayReady = false;
    updateSimulationModeUi();
    addEvent("演化暂时停驻", "你可以继续编辑地形，或检查模型窗口中的运行时设定。", "现在");
  }
  updateRunWorldButton();
}

function toggleSimulationMode() {
  state.simulationMode = state.simulationMode === "manual" ? "auto" : "manual";
  if (state.simulationMode === "manual" && state.simulationTimer && state.isRunning) {
    clearTimeout(state.simulationTimer);
    state.simulationTimer = null;
    state.nextDayReady = true;
  } else if (state.simulationMode === "auto" && state.nextDayReady && state.isRunning && !state.dayInProgress) {
    state.nextDayReady = false;
    updateSimulationModeUi();
    state.simulationTimer = setTimeout(runSimulationDay, DAY_SETTLE_MS);
  } else {
    updateSimulationModeUi();
  }
  saveLocal();
}

function advanceManualDay() {
  if (state.simulationMode !== "manual" || !state.nextDayReady || state.dayInProgress || !state.isRunning) return;
  state.nextDayReady = false;
  updateSimulationModeUi();
  return runSimulationDay();
}

async function testConnection() {
  const testRevision = state.worldRevision;
  const hint = $("#connectionHint");
  const button = $("#testConnectionBtn");
  readModelConfig();
  button.disabled = true;
  button.textContent = "请求中…";
  hint.textContent = "正在测试所有模型";
  const configs = configuredModels();
  const messages = [
    { role: "system", content: "你是一个连接测试助手。只用中文回复‘连接成功’，不要补充其他内容。" },
    { role: "user", content: "请确认模型连接。" },
  ];
  try {
    if (!configs.length) throw new Error("请先填写至少一个模型配置");
    const results = await Promise.all(configs.map(async (config) => {
      try {
        const result = await callModel(messages, 20, config);
        return { config, ok: true, result };
      } catch (error) {
        return { config, ok: false, error };
      }
    }));
    if (testRevision !== state.worldRevision) return;
    const succeeded = results.filter((entry) => entry.ok);
    const failed = results.filter((entry) => !entry.ok);
    const statuses = results.map((entry) => `${entry.config.model}${entry.ok ? "成功" : `失败：${entry.error.message || "请求失败"}`}`);
    state.model.connected = succeeded.some((entry) => entry.config.id === modelConfigKey(state.model));
    (state.modelPool || []).forEach((config) => {
      const result = results.find((entry) => entry.config.id === modelConfigKey(config));
      if (result) config.connected = result.ok;
    });
    setConnectionUi(succeeded.length > 0, succeeded.length ? `${succeeded.length}/${results.length} 个模型可用` : "连接失败");
    hint.textContent = statuses.join("；");
    button.textContent = succeeded.length ? "重新测试" : "重试连接";
    addEvent("模型连接测试完成", `已测试${results.length}个模型：${succeeded.length}个成功，${failed.length}个失败。`, "现在");
  } catch (error) {
    if (testRevision !== state.worldRevision) return;
    state.model.connected = false;
    setConnectionUi(false, "连接失败");
    hint.textContent = error.message || "请求失败，请检查本地代理和配置";
    button.textContent = "重试连接";
  } finally {
    button.disabled = false;
  }
}

function bindEvents() {
  $("#worldNameInput").addEventListener("input", (event) => { state.worldName = event.target.value || "未命名世界"; updateWorldIdentity(); saveLocal(); });
  $("#terrainTools").addEventListener("click", (event) => { const button = event.target.closest(".terrain-tool"); if (!button) return; state.selectedTerrain = button.dataset.terrain; $$(".terrain-tool").forEach((item) => item.classList.toggle("selected", item === button)); $("#activeToolLabel").textContent = terrainLabels[state.selectedTerrain]; });
  $("#worldMap").addEventListener("pointerdown", (event) => { const tile = event.target.closest(".map-tile"); if (!tile) return; if (state.isPlacingAgent) { placeActiveAgent(tile); return; } state.isPainting = true; tile.setPointerCapture?.(event.pointerId); paintTile(tile); });
  $("#worldMap").addEventListener("pointermove", (event) => { if (state.isPlacingAgent || !state.isPainting) return; const tile = event.target.closest(".map-tile"); if (tile) paintTile(tile); });
  window.addEventListener("pointerup", () => {
    if (!state.isPainting) return;
    state.isPainting = false;
    ensureBeastsForMap();
    renderMap();
    saveLocal();
  });
  $("#randomizeBtn").addEventListener("click", randomizeMap);
  $("#clearMapBtn").addEventListener("click", clearMap);
  $("#moveAgentBtn").addEventListener("click", () => { if (!state.isPlacingAgent && state.isRunning) runWorld(); state.isPlacingAgent = !state.isPlacingAgent; state.isPainting = false; updatePlacementUi(); });
  $("#runWorldBtn").addEventListener("click", runWorld);
  $("#simulationModeBtn").addEventListener("click", toggleSimulationMode);
  $("#nextDayBtn").addEventListener("click", advanceManualDay);
  $("#saveWorldBtn").addEventListener("click", exportWorldArchive);
  $("#importWorldBtn").addEventListener("click", () => $("#importWorldInput").click());
  $("#importWorldInput").addEventListener("change", (event) => {
    importWorldArchive(event.target.files?.[0]);
    event.target.value = "";
  });
  $("#resetWorldBtn").addEventListener("click", resetWorld);
  $("#testConnectionBtn").addEventListener("click", testConnection);
  $("#refreshThoughtsBtn").addEventListener("click", () => refreshAgentThoughts());
  $("#addModelBtn")?.addEventListener("click", addModelPoolConfig);
  $("#modelPoolList")?.addEventListener("input", updateModelPoolField);
  $("#modelPoolList")?.addEventListener("change", updateModelPoolField);
  $("#modelPoolList")?.addEventListener("click", removeModelPoolConfig);
  $("#providerSelect").addEventListener("change", (event) => applyProviderPreset(event.target.value));
  ["providerSelect", "modelInput", "embeddingModelInput", "endpointInput", "apiKeyInput"].forEach((id) => {
    const updateConfig = () => { readModelConfig(); state.memoryEmbeddingUnavailableKey = ""; };
    $(`#${id}`).addEventListener("input", updateConfig);
    $(`#${id}`).addEventListener("change", updateConfig);
  });
  $("#copyPromptBtn").addEventListener("click", async () => { await navigator.clipboard?.writeText($("#promptPreview").textContent); $("#copyPromptBtn").textContent = "✓"; setTimeout(() => { $("#copyPromptBtn").textContent = "□"; }, 1200); });
  $("#modelDebugPanel").addEventListener("toggle", (event) => { state.debugThoughtsOpen = event.target.open; });
  $("#clearDebugBtn").addEventListener("click", () => { state.debugLog = []; renderDebugPanel(); });
  $("#agentList").addEventListener("click", (event) => {
    const card = event.target.closest(".agent-card");
    if (!card) return;
    const index = state.agents.findIndex((agent) => agent.id === card.dataset.id);
    if (index > 0) state.agents.unshift(state.agents.splice(index, 1)[0]);
    state.activeAgentId = card.dataset.id;
    renderAgents();
    updatePlacementUi();
    saveLocal();
  });
  $(".agent-memory").addEventListener("click", (event) => {
    const jump = event.target.closest("[data-memory-jump]");
    if (jump) {
      event.preventDefault();
      const agentId = jump.dataset.memoryAgent;
      const index = Number(jump.dataset.memoryIndex);
      state.activeAgentId = agentId;
      state.memoryViewMode = "all";
      state.memoryFocusTarget = { agentId, index };
      $(".agent-memory").open = true;
      renderAgents();
      setTimeout(() => document.getElementById(memoryAnchorId(agentId, index))?.scrollIntoView({ block: "center", behavior: "smooth" }), 0);
      return;
    }
    if (event.target.closest("[data-memory-scope='thought']")) {
      state.memoryViewMode = state.memoryViewMode === "thought" ? "all" : "thought";
      state.memoryFocusTarget = null;
      renderAgents();
      return;
    }
    const button = event.target.closest("[data-memory-sort]");
    if (!button) return;
    state.memorySortMode = button.dataset.memorySort;
    renderAgents();
  });
  $("#agentList").addEventListener("dragstart", (event) => {
    const card = event.target.closest(".agent-card");
    if (!card || !card.draggable) return;
    state.draggedAgentId = card.dataset.id;
    card.classList.add("dragging");
    event.dataTransfer?.setData("text/plain", state.draggedAgentId);
    if (event.dataTransfer) event.dataTransfer.effectAllowed = "move";
  });
  $("#agentList").addEventListener("dragover", (event) => {
    const card = event.target.closest(".agent-card");
    if (!card || !state.draggedAgentId || card.dataset.id === state.draggedAgentId) return;
    event.preventDefault();
    list.querySelectorAll(".drag-over").forEach((item) => item.classList.remove("drag-over"));
    card.classList.add("drag-over");
    if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
  });
  $("#agentList").addEventListener("drop", (event) => {
    const card = event.target.closest(".agent-card");
    if (!card || !state.draggedAgentId || card.dataset.id === state.draggedAgentId) return;
    event.preventDefault();
    const fromIndex = state.agents.findIndex((agent) => agent.id === state.draggedAgentId);
    const targetIndex = card.dataset.id === state.activeAgentId
      ? 1
      : state.agents.findIndex((agent) => agent.id === card.dataset.id);
    if (fromIndex >= 0 && targetIndex >= 0) {
      const [dragged] = state.agents.splice(fromIndex, 1);
      const insertIndex = Math.min(Math.max(0, targetIndex - (fromIndex < targetIndex ? 1 : 0)), state.agents.length);
      state.agents.splice(insertIndex, 0, dragged);
      renderAgents();
      saveLocal();
    }
    state.draggedAgentId = null;
  });
  $("#agentList").addEventListener("dragend", (event) => {
    event.target.closest(".agent-card")?.classList.remove("dragging");
    list.querySelectorAll(".drag-over").forEach((item) => item.classList.remove("drag-over"));
    state.draggedAgentId = null;
  });
  $("#addAgentBtn").addEventListener("click", () => { $("#agentModal").classList.remove("hidden"); $("#agentModal").setAttribute("aria-hidden", "false"); $("#agentNameInput").focus(); });
  $("#closeAgentModal").addEventListener("click", closeAgentModal);
  $("#agentModal").addEventListener("click", (event) => { if (event.target.id === "agentModal") closeAgentModal(); });
  $("#agentForm").addEventListener("submit", (event) => { event.preventDefault(); const name = $("#agentNameInput").value.trim(); if (!name) return; const trait = $("#agentTraitInput").value; const memory = $("#agentMemoryInput").value.trim(); const id = `agent-${Date.now()}`; const agent = ensureAgentData(makeAgent({ id, name, trait, x: Math.floor(MAP_COLS / 2), y: Math.floor(MAP_ROWS / 2), memory: memory ? [memory] : [] })); agent.status = "刚刚诞生"; agent.hunger = 100; agent.hydration = 100; agent.stamina = 100; state.agents.push(agent); discoverLocal(agent); state.activeAgentId = id; closeAgentModal(); renderAgents(); renderMap(); saveLocal(); addEvent(`${name} 被放入世界`, `${name}带着一段新记忆，出现在大陆中央。`, "刚刚"); event.target.reset(); });
  $("#focusMapBtn").addEventListener("click", () => addEvent("地图洞察", "水源与资源点形成一条西北—东南迁徙走廊，适合观察协作如何出现。", "现在"));
  document.addEventListener("keydown", (event) => { const keyMap = { p: "plains", w: "water", f: "forest", m: "mountain", d: "desert", s: "shrub", c: "coal" }; const terrain = keyMap[event.key.toLowerCase()]; if (!terrain) return; state.selectedTerrain = terrain; $$(".terrain-tool").forEach((item) => item.classList.toggle("selected", item.dataset.terrain === terrain)); $("#activeToolLabel").textContent = terrainLabels[terrain]; });
}

function closeAgentModal() { $("#agentModal").classList.add("hidden"); $("#agentModal").setAttribute("aria-hidden", "true"); }

loadLocal();
loadModelPreferences();
if (!state.map.length) createMap();
updateModelInputs();
updateWorldIdentity();
renderMap();
renderAgents();
renderEventTimeline();
renderDebugPanel();
updateSimulationModeUi();
updateRunWorldButton();
bindEvents();
updatePlacementUi();
