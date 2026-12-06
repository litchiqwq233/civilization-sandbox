"""原初之境原型的静态文件服务器与 OpenAI 兼容模型代理。

启动后访问 http://127.0.0.1:8012。API Key 只在本次请求中经过本地代理，
不会写入磁盘、日志或浏览器 localStorage。
"""

import json
import html
import os
import re
import tempfile
from datetime import datetime, timezone
import urllib.error
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import quote, urlparse


ROOT = Path(__file__).resolve().parent
HOST = "127.0.0.1"
PORT = int(os.environ.get("ORIGIN_PORT", "8012"))
ARCHIVE_DIR = ROOT / "存档"
TERRAIN_COLORS = {
    "plains": "#a9c69f", "water": "#68a7c5", "forest": "#56866c",
    "mountain": "#8993a0", "desert": "#d9b477", "shrub": "#80a957", "coal": "#4e5963",
}


def atomic_write(path, content):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile("wb", dir=path.parent, delete=False) as temporary:
        temporary.write(content)
        temporary.flush()
        os.fsync(temporary.fileno())
        temporary_path = Path(temporary.name)
    temporary_path.replace(path)


def map_section(title, grid, agents):
    if not isinstance(grid, list) or not grid or not isinstance(grid[0], list):
        return ""
    cols, rows, size = len(grid[0]), len(grid), 24
    cells = []
    for y, row in enumerate(grid):
        for x, terrain in enumerate(row):
            color = TERRAIN_COLORS.get(str(terrain), "#dce3e8")
            cells.append(f'<rect x="{x * size}" y="{y * size}" width="{size}" height="{size}" fill="{color}" stroke="#ffffff" stroke-width="1"/>')
    markers = []
    legend = []
    for index, agent in enumerate(agents, 1):
        position = agent.get("position") or agent
        x, y = int(position.get("x", -1)), int(position.get("y", -1))
        if x < 0 or y < 0 or x >= cols or y >= rows:
            continue
        cx, cy = x * size + size / 2, y * size + size / 2
        markers.append(f'<circle cx="{cx}" cy="{cy}" r="8" fill="#ffffff" stroke="#c45e4b" stroke-width="2"/><text x="{cx}" y="{cy + 3}" text-anchor="middle" font-size="8" font-weight="700" fill="#8d3f34">{index}</text>')
        legend.append(f'<li><b>{index}.</b> {html.escape(str(agent.get("name", "原灵")))}（{x},{y}）· {html.escape(str(agent.get("status", "")))}</li>')
    legend_html = "".join(legend) or "<li>无原灵</li>"
    return f'<section class="map-section"><h3>{html.escape(title)}</h3><svg viewBox="0 0 {cols * size} {rows * size}" role="img" aria-label="{html.escape(title)}地图">{"".join(cells)}{"".join(markers)}</svg><ul class="map-legend">{legend_html}</ul></section>'


def behavior_hypotheses(agent):
    profile = agent.get("personalityProfile", {}) if isinstance(agent.get("personalityProfile", {}), dict) else {}
    hypotheses = profile.get("hypotheses", []) if isinstance(profile.get("hypotheses", []), list) else []
    values = []
    for item in hypotheses[:3]:
        if not isinstance(item, dict) or not item.get("statement"):
            continue
        confidence = float(item.get("confidence", 0.5) or 0.5)
        values.append(f'{item.get("statement")}（暂定信心{round(confidence * 100)}%，支持{item.get("supportCount", 0)}，反证{item.get("counterCount", 0)}）')
    if not values:
        values = [f'{tag}（旧版标签，仅展示）' for tag in profile.get("tags", []) if tag]
    return "；".join(values) or "尚未形成"


def archive_memory_meta(agent, index):
    memories = agent.get("memory", []) if isinstance(agent.get("memory"), list) else []
    metadata = agent.get("memoryMeta", []) if isinstance(agent.get("memoryMeta"), list) else []
    value = metadata[index] if index < len(metadata) and isinstance(metadata[index], dict) else {}
    return {
        "id": str(value.get("id") or f'{agent.get("id", "agent")}-memory-{index}'),
        "createdDay": value.get("createdDay", "—"),
        "importance": value.get("importance", "—"),
        "type": "反思" if value.get("type") == "reflection" else "经历",
        "sourceMemoryIds": value.get("sourceMemoryIds", []) if isinstance(value.get("sourceMemoryIds", []), list) else [],
        "entry": memories[index] if index < len(memories) else "",
    }


def archive_agent_cards(agents):
    cards = []
    for agent in agents:
        memories = agent.get("memory", []) if isinstance(agent.get("memory"), list) else []
        memory_items = [{**archive_memory_meta(agent, index), "originalIndex": index} for index in range(len(memories))]
        memory_items.sort(key=lambda item: (int(item["createdDay"]) if str(item["createdDay"]).isdigit() else -1, item["originalIndex"]), reverse=True)
        memory_rows = []
        for item in memory_items:
            source_links = []
            for source_id in item["sourceMemoryIds"]:
                source_index = next((index for index in range(len(memories)) if archive_memory_meta(agent, index)["id"] == source_id), None)
                if source_index is None:
                    source_links.append(html.escape(str(source_id)))
                else:
                    source_links.append(f'<a href="#archive-{html.escape(str(agent.get("id", "agent")))}-memory-{source_index}">#{source_index + 1}</a>')
            source_text = "、".join(source_links) if source_links else "原始经历"
            memory_rows.append(
                '<article id="archive-%s-memory-%s" class="archive-memory-entry" data-created-day="%s" data-importance="%s">'
                '<div class="archive-memory-meta"><span>#%s · 第%s日 · %s</span><strong>重要性%s/10</strong></div>'
                '<p>%s</p><p class="source">来源：%s</p></article>' % (
                    html.escape(str(agent.get("id", "agent"))),
                    item["originalIndex"],
                    html.escape(str(item["createdDay"])),
                    html.escape(str(item["importance"] if str(item["importance"]).replace(".", "", 1).isdigit() else 0)),
                    item["originalIndex"] + 1,
                    html.escape(str(item["createdDay"])),
                    html.escape(str(item["type"])),
                    html.escape(str(item["importance"])),
                    html.escape(str(item["entry"])),
                    source_text,
                )
            )
        if not memory_rows:
            memory_rows.append('<p class="archive-empty">尚无私有记忆。</p>')
        card_id = html.escape(str(agent.get("id", "agent")))
        alive = agent.get("alive", True)
        status = "存活" if alive else str(agent.get("deathReason") or agent.get("status") or "已死亡")
        inventory = agent.get("inventory", {}) if isinstance(agent.get("inventory"), dict) else {}
        card_summary = (
            '<summary><div class="archive-agent-avatar">%s</div><div class="archive-agent-main">'
            '<h3>%s <span class="archive-status %s">%s</span></h3>'
            '<p>%s</p><div class="archive-agent-stats"><span>记忆 %s</span><span>反思 %s</span><span>位置（%s，%s）</span></div>'
            '</div><span class="archive-card-chevron">⌄</span></summary>' % (
                html.escape(str(agent.get("name", "原灵"))[:1]),
                html.escape(str(agent.get("name", "原灵"))),
                "alive" if alive else "dead",
                html.escape(status),
                html.escape(str(agent.get("trait", ""))),
                len(memories),
                len(agent.get("reflectionRecords", [])) if isinstance(agent.get("reflectionRecords"), list) else 0,
                html.escape(str(agent.get("x", "—"))),
                html.escape(str(agent.get("y", "—"))),
            )
        )
        cards.append(
            '<details class="archive-agent-card" id="archive-agent-%s">%s'
            '<div class="archive-agent-body">'
            '<div class="archive-agent-overview"><p><b>最近想法：</b>%s</p><p><b>行为倾向假设（仅参考）：</b>%s</p>'
            '<p><b>生存状态：</b>饱食%s · 水分%s · 生命%s · 背包食物%s、木材%s、石料%s</p></div>'
            '<div class="archive-memory-toolbar"><span>私有记忆</span><button type="button" data-archive-sort="recent">最近</button><button type="button" data-archive-sort="important">最重要</button><span class="archive-sort-hint">点击排序，来源编号可跳转</span></div>'
            '<div class="archive-memory-list" data-archive-memory-list="%s">%s</div>'
            '<div class="archive-subsection"><h4>主题摘要</h4>%s</div>'
            '<div class="archive-subsection"><h4>反思记录</h4>%s</div>'
            '</div></details>' % (
                card_id,
                card_summary,
                html.escape(str(agent.get("thought", "暂无"))),
                html.escape(behavior_hypotheses(agent)),
                html.escape(str(agent.get("hunger", "—"))),
                html.escape(str(agent.get("hydration", agent.get("thirst", "—")))),
                html.escape(str(agent.get("health", "—"))),
                html.escape(str(inventory.get("food", 0))),
                html.escape(str(inventory.get("wood", 0))),
                html.escape(str(inventory.get("stone", 0))),
                card_id,
                "".join(memory_rows),
                "".join('<article><b>%s</b><p>%s</p><small>来源：%s</small></article>' % (
                    html.escape(str(topic.get("label", topic.get("theme", "主题")))),
                    html.escape(str(topic.get("summary", ""))),
                    html.escape("、".join(topic.get("sourceMemoryIds", [])))
                ) for topic in agent.get("topicMemories", []) if isinstance(topic, dict)) or '<p class="archive-empty">尚无主题摘要。</p>',
                "".join('<article><b>第%s日 · %s</b><p>%s</p><small>改变判断：%s；目标影响：%s；未解决问题：%s；来源：%s</small></article>' % (
                    html.escape(str(item.get("createdDay", "—"))),
                    html.escape(str(item.get("confidence", "medium"))),
                    html.escape(str(item.get("insight", ""))),
                    html.escape(str(item.get("changedBelief", ""))),
                    html.escape(str(item.get("effectOnGoal", ""))),
                    html.escape(str(item.get("openQuestion", ""))),
                    html.escape("、".join(item.get("sourceMemoryIds", [])))
                ) for item in agent.get("reflectionRecords", []) if isinstance(item, dict)) or '<p class="archive-empty">尚无反思记录。</p>',
            )
        )
    return "".join(cards) or '<p class="archive-empty">尚无原灵。</p>'


def archive_html(archive):
    world = archive.get("snapshot", {})
    turns = sorted(archive.get("turns", []), key=lambda turn: int(turn.get("day", 0) or 0), reverse=True)
    events = archive.get("events", [])
    agents = world.get("agents", [])
    agent_cards = archive_agent_cards(agents)
    escaped_payload = json.dumps(archive, ensure_ascii=False, separators=(",", ":"))
    escaped_payload = escaped_payload.replace("&", "\\u0026").replace("<", "\\u003c").replace(">", "\\u003e")
    event_rows = "".join(
        "<article><small>%s</small><h3>%s</h3><p>%s</p></article>" % (
            html.escape(str(event.get("time", "—"))),
            html.escape(str(event.get("title", "事件"))),
            html.escape(str(event.get("description", ""))),
        )
        for event in events
    ) or "<p>暂无事件纪事。</p>"
    turn_rows = "".join(
        "<section><h3>第%s日</h3>%s%s%s</section>" % (
            html.escape(str(turn.get("day", "—"))),
            map_section(f"第{turn.get('day', '—')}日地图", turn.get("map", []), [agent for agent in turn.get("agents", []) if agent.get("alive", True)]),
            "".join(
                "<article><h4>%s · %s</h4><p>%s</p><p>%s</p>%s</article>" % (
                    html.escape(str(agent.get("name", "原灵"))),
                    html.escape(str(agent.get("status", ""))),
                    html.escape("；".join(agent.get("actionDetails", []))),
                    html.escape(str(agent.get("thought", ""))),
                    "<p>新增记忆：%s</p>" % html.escape("；".join(agent.get("newMemories", []))) if agent.get("newMemories") else "",
                )
                for agent in turn.get("agents", []) if agent.get("alive", True)
            ),
            "<p class=\"death-summary\">本日死亡：%s</p>" % html.escape("；".join(f"{death.get('name', '原灵')}（{death.get('cause', '已死亡')}）" for death in turn.get("deaths", []))) if turn.get("deaths") else "",
        )
        for turn in turns
    ) or "<p>尚无已完成轮次。</p>"
    agent_rows = "".join(
        "<tr><td>%s</td><td>%s</td><td>%s</td><td>%s</td><td>%s</td><td>%s</td></tr>" % (
            html.escape(str(agent.get("name", "原灵"))),
            html.escape(str(agent.get("status", ""))),
            html.escape(str(agent.get("thought", ""))),
            len(agent.get("memory", [])) if isinstance(agent.get("memory"), list) else 0,
            html.escape(behavior_hypotheses(agent)),
            len(agent.get("reflectionRecords", [])) if isinstance(agent.get("reflectionRecords"), list) else 0,
        )
        for agent in agents
    )
    legacy_memory_rows = "".join(
        "<section class=\"agent-memory\"><h3>%s · 私有记忆（%s条）</h3><p><b>初始特质：</b>%s　<b>行为倾向假设（仅参考）：</b>%s</p>%s%s%s</section>" % (
            html.escape(str(agent.get("name", "原灵"))),
            len(agent.get("memory", [])) if isinstance(agent.get("memory"), list) else 0,
            html.escape(str(agent.get("trait", ""))),
            html.escape(behavior_hypotheses(agent)),
            "".join("<article><small>#%s · 第%s日 · %s · 重要性%s/10</small><p>%s</p><p class=\"source\">来源：%s</p></article>" % (
                index + 1,
                html.escape(str((agent.get("memoryMeta", [{}] * len(agent.get("memory", [])))[index] if isinstance(agent.get("memoryMeta"), list) and index < len(agent.get("memoryMeta", [])) else {}).get("createdDay", "—"))),
                html.escape(str((agent.get("memoryMeta", [{}] * len(agent.get("memory", [])))[index] if isinstance(agent.get("memoryMeta"), list) and index < len(agent.get("memoryMeta", [])) else {}).get("type", "经历"))),
                html.escape(str((agent.get("memoryMeta", [{}] * len(agent.get("memory", [])))[index] if isinstance(agent.get("memoryMeta"), list) and index < len(agent.get("memoryMeta", [])) else {}).get("importance", "—"))),
                html.escape(str(entry)),
                html.escape("、".join((agent.get("memoryMeta", [{}] * len(agent.get("memory", [])))[index] if isinstance(agent.get("memoryMeta"), list) and index < len(agent.get("memoryMeta", [])) else {}).get("sourceMemoryIds", [])) or "原始经历"),
            ) for index, entry in enumerate(agent.get("memory", []))) if isinstance(agent.get("memory"), list) else "",
            "<h4>主题摘要</h4>" + "".join("<article><b>%s</b><p>%s</p><small>来源：%s</small></article>" % (html.escape(str(topic.get("label", topic.get("theme", "主题")))), html.escape(str(topic.get("summary", ""))), html.escape("、".join(topic.get("sourceMemoryIds", [])))) for topic in agent.get("topicMemories", []) if isinstance(agent.get("topicMemories"), list)),
            "<h4>反思记录</h4>" + "".join("<article><b>第%s日 · %s</b><p>%s</p><p><small>改变判断：%s；目标影响：%s；未解决问题：%s；来源：%s</small></p></article>" % (html.escape(str(item.get("createdDay", "—"))), html.escape(str(item.get("confidence", "medium"))), html.escape(str(item.get("insight", ""))), html.escape(str(item.get("changedBelief", ""))), html.escape(str(item.get("effectOnGoal", ""))), html.escape(str(item.get("openQuestion", ""))), html.escape("、".join(item.get("sourceMemoryIds", [])))) for item in agent.get("reflectionRecords", []) if isinstance(agent.get("reflectionRecords"), list)),
        )
        for agent in agents
    )
    return f'''<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>{html.escape(str(world.get("worldName", "原初之境存档")))} · 世界存档</title>
<style>body{{max-width:1100px;margin:36px auto;padding:0 20px;color:#1d2b3d;font:16px/1.7 system-ui,"PingFang SC",sans-serif}}h1,h2{{line-height:1.25}}.meta{{color:#64748b}}table{{width:100%;border-collapse:collapse}}th,td{{padding:9px;border-bottom:1px solid #dbe3ea;text-align:left;vertical-align:top}}article{{padding:12px 0;border-bottom:1px solid #dbe3ea}}small{{color:#64748b}}.source{{color:#64748b;font-size:13px}}.format{{padding:12px;background:#eef7f5;border-left:3px solid #087f80}}.map-section{{margin:18px 0;padding-bottom:14px;border-bottom:1px solid #dbe3ea}}.map-section svg{{display:block;width:100%;height:auto;border:1px solid #dbe3ea}}.map-legend{{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:4px 18px;padding-left:20px;font-size:13px}}.agent-memory{{margin:24px 0;padding:18px;border:1px solid #dbe3ea;border-radius:10px;background:#fbfdfe}}.agent-memory h3{{margin-top:0}}.agent-memory h4{{margin-bottom:0}}.archive-agent-cards{{display:grid;grid-template-columns:repeat(auto-fit,minmax(330px,1fr));gap:14px;margin:16px 0 28px}}.archive-agent-card{{border:1px solid #d5e1e5;border-radius:12px;background:#fbfefe;overflow:hidden;box-shadow:0 2px 8px #183b4210}}.archive-agent-card[open]{{grid-column:1/-1}}.archive-agent-card summary{{display:flex;align-items:center;gap:12px;padding:16px;cursor:pointer;list-style:none;background:#f1f9f8}}.archive-agent-card summary::-webkit-details-marker{{display:none}}.archive-agent-avatar{{width:42px;height:42px;border-radius:50%;background:#dceee9;color:#087f80;display:grid;place-items:center;font-weight:700;font-size:20px;flex:none}}.archive-agent-main{{min-width:0;flex:1}}.archive-agent-main h3{{margin:0;font-size:19px}}.archive-agent-main p{{margin:2px 0;color:#536b79}}.archive-status{{font-size:12px;padding:2px 7px;border-radius:999px;margin-left:5px;font-weight:500}}.archive-status.alive{{color:#087f80;background:#dff4ee}}.archive-status.dead{{color:#a0453a;background:#fde8e4}}.archive-agent-stats{{display:flex;gap:12px;color:#758b96;font-size:12px;flex-wrap:wrap}}.archive-card-chevron{{color:#708891;font-size:22px;transition:transform .2s}}.archive-agent-card[open] .archive-card-chevron{{transform:rotate(180deg)}}.archive-agent-body{{padding:0 16px 18px}}.archive-agent-overview{{padding:10px 0;border-bottom:1px solid #e1eaec}}.archive-agent-overview p{{margin:5px 0}}.archive-memory-toolbar{{display:flex;align-items:center;gap:7px;padding:14px 0 5px;font-size:14px}}.archive-memory-toolbar button{{border:1px solid #b9d8d4;border-radius:7px;background:white;padding:5px 10px;color:#087f80;cursor:pointer}}.archive-memory-toolbar button.active{{background:#e4f5f2}}.archive-sort-hint{{margin-left:auto;color:#80939c;font-size:12px}}.archive-memory-list{{display:flex;flex-direction:column}}.archive-memory-entry{{padding:10px 0;border-bottom:1px solid #e4ecee}}.archive-memory-entry p{{margin:5px 0}}.archive-memory-meta{{display:flex;justify-content:space-between;gap:10px;color:#80939c;font-size:12px}}.archive-memory-meta strong{{color:#087f80;font-weight:500}}.archive-subsection{{margin-top:14px}}.archive-subsection h4{{margin:0;color:#355768}}.archive-empty{{color:#8a9aa1;font-style:italic}}.archive-agent-card a{{color:#087f80;text-decoration:underline}}</style>
<main><h1>{html.escape(str(world.get("worldName", "未命名世界")))}</h1>
<p class="meta">原初之境世界存档 · 第 {html.escape(str(world.get("day", 0)))} 日 · 共 {len(turns)} 轮 · 保存时间 {html.escape(str(archive.get("savedAt", "未知")))}</p>
<p class="format">这是一份可阅读、可导入的完整存档。下方为人类可读纪事；文件末尾嵌入标准 JSON 数据，导入应用时会据此恢复世界。API Key 不包含在存档中。</p>
<h2>原灵</h2><p class="meta">点击卡片展开该原灵的私有记忆、主题摘要与反思。卡片内可切换“最近 / 最重要”排序。</p><div class="archive-agent-cards">{agent_cards}</div>
<details><summary><b>查看原灵汇总表</b></summary><table><thead><tr><th>原灵</th><th>状态</th><th>最近想法</th><th>记忆条数</th><th>行为倾向假设（仅参考）</th><th>反思数</th></tr></thead><tbody>{agent_rows}</tbody></table></details>
<h2>逐日历史记录（最新在前）</h2><p class="meta">这里记录每天的地图、行动、公开思考、当天新增记忆和死亡情况。完整私有记忆只在上方对应原灵卡片中展示，并保存在机器可读存档数据内。</p>{turn_rows}<h2>世界事件</h2>{event_rows}
<p class="meta">机器数据位于本页内嵌的 application/json 存档区，可由应用直接读取。</p></main>
<script>(function(){{
  document.querySelectorAll('.archive-agent-card').forEach(function(card) {{
    var list = card.querySelector('.archive-memory-list');
    var original = Array.from(list.querySelectorAll('.archive-memory-entry'));
    var buttons = card.querySelectorAll('[data-archive-sort]');
    function sort(mode) {{
      var rows = original.slice().sort(function(a,b) {{
        if (mode === 'important') return (Number(b.dataset.importance)||0)-(Number(a.dataset.importance)||0) || (Number(b.dataset.createdDay)||0)-(Number(a.dataset.createdDay)||0);
        return (Number(b.dataset.createdDay)||0)-(Number(a.dataset.createdDay)||0);
      }});
      rows.forEach(function(row) {{ list.appendChild(row); }});
      buttons.forEach(function(button) {{ button.classList.toggle('active', button.dataset.archiveSort === mode); }});
    }}
    buttons.forEach(function(button) {{ button.addEventListener('click', function() {{ sort(button.dataset.archiveSort); }}); }});
    sort('recent');
  }});
}})();</script>
<script id="yuan-chu-jing-archive" type="application/json">{escaped_payload}</script></html>'''.encode("utf-8")


def write_json(handler, payload, status=200):
    encoded = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Content-Length", str(len(encoded)))
    handler.end_headers()
    handler.wfile.write(encoded)


def extract_content(payload):
    choices = payload.get("choices") or []
    if choices:
        message = choices[0].get("message") or {}
        content = message.get("content", "")
        if isinstance(content, list):
            content = "".join(str(item.get("text", "")) if isinstance(item, dict) else str(item) for item in content)
        if str(content).strip():
            return str(content).strip()
        # 某些 thinking 模型会把公开文本放在 reasoning_content 或 thinking 字段。
        for key in ("reasoning_content", "thinking"):
            fallback = message.get(key, "")
            if isinstance(fallback, list):
                fallback = "".join(str(item.get("text", "")) if isinstance(item, dict) else str(item) for item in fallback)
            if str(fallback).strip():
                return str(fallback).strip()

    # 兼容 Ollama 原生 /api/chat 返回的 message.content 结构。
    message = payload.get("message") or {}
    content = message.get("content", "")
    if isinstance(content, list):
        content = "".join(str(item.get("text", "")) if isinstance(item, dict) else str(item) for item in content)
    return str(content).strip()


def _text_value(value):
    if isinstance(value, list):
        return "".join(str(item.get("text", "")) if isinstance(item, dict) else str(item) for item in value).strip()
    return str(value or "").strip()


def extract_thought(payload):
    """Extract only model reasoning for the test panel; never expose request/response JSON."""
    choices = payload.get("choices") or []
    message = choices[0].get("message") or {} if choices else {}
    parts = []
    for source in (message, choices[0] if choices else {}, payload):
        if not isinstance(source, dict):
            continue
        for key in ("reasoning_content", "reasoning", "thinking", "analysis"):
            value = _text_value(source.get(key))
            if value and value not in parts:
                parts.append(value)
    if parts:
        return "\n\n".join(parts)
    content = _text_value(message.get("content")) if isinstance(message, dict) else ""
    if content:
        try:
            parsed = json.loads(content)
            if isinstance(parsed, dict) and _text_value(parsed.get("thought")):
                return _text_value(parsed["thought"])
        except (TypeError, ValueError, json.JSONDecodeError):
            pass
    return ""


def ollama_native_target(endpoint):
    parsed = urlparse(endpoint.rstrip("/"))
    if parsed.path.endswith("/api/chat"):
        return endpoint.rstrip("/")
    base = f"{parsed.scheme}://{parsed.netloc}{parsed.path.rstrip('/')}"
    if base.endswith("/v1"):
        base = base[:-3]
    return base + "/api/chat"


def ollama_embedding_target(endpoint):
    parsed = urlparse(endpoint.rstrip("/"))
    base = f"{parsed.scheme}://{parsed.netloc}{parsed.path.rstrip('/')}"
    if base.endswith("/v1"):
        base = base[:-3]
    return base + "/api/embed"


class OriginHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        # 原型频繁修改 app.js；禁止浏览器缓存，避免刷新后仍运行旧规则。
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_OPTIONS(self):
        if self.path in {"/api/chat", "/api/embeddings", "/api/archive/save"}:
            self.send_response(204)
            self.send_header("Access-Control-Allow-Origin", "http://127.0.0.1:%s" % PORT)
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
            self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
            self.end_headers()
            return
        self.send_error(404)

    def do_POST(self):
        route = urlparse(self.path).path
        if route == "/api/archive/save":
            try:
                length = int(self.headers.get("Content-Length", "0"))
                if length <= 0 or length > 64 * 1024 * 1024:
                    raise ValueError("存档为空或超过 64MB")
                archive = json.loads(self.rfile.read(length).decode("utf-8"))
                archive_id = str(archive.get("archiveId", ""))
                if not re.fullmatch(r"[a-zA-Z0-9_-]{8,80}", archive_id):
                    raise ValueError("存档编号无效")
                if archive.get("schemaVersion") != 1 or not isinstance(archive.get("snapshot"), dict):
                    raise ValueError("不支持的存档格式")
                archive["savedAt"] = datetime.now(timezone.utc).isoformat(timespec="seconds")
                atomic_write(ARCHIVE_DIR / f"{archive_id}.html", archive_html(archive))
                atomic_write(ARCHIVE_DIR / "active.json", json.dumps({"archiveId": archive_id}, ensure_ascii=False).encode("utf-8"))
                write_json(self, {"ok": True, "archiveId": archive_id, "savedAt": archive["savedAt"]})
            except (ValueError, TypeError, json.JSONDecodeError) as error:
                write_json(self, {"error": str(error)}, 400)
            except OSError as error:
                write_json(self, {"error": f"本地存档写入失败：{error}"}, 500)
            return
        if route not in {"/api/chat", "/api/embeddings"}:
            self.send_error(404)
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length <= 0 or length > 256 * 1024:
                raise ValueError("请求体为空或超过 256KB")
            body = json.loads(self.rfile.read(length).decode("utf-8"))
            endpoint = str(body.get("endpoint", "")).strip()
            model = str(body.get("model", "")).strip()
            provider = str(body.get("provider", "OpenAI 兼容接口"))
            api_key = str(body.get("api_key", "")).strip().strip('"\'')
            is_embedding_request = route == "/api/embeddings"
            try:
                temperature = min(1.5, max(0.0, float(body.get("temperature", 0.7))))
            except (TypeError, ValueError):
                temperature = 0.7
            # 用户常会把完整的 "Bearer sk-..." 粘贴进输入框，这里统一清理前缀。
            if api_key.lower().startswith("bearer "):
                api_key = api_key[7:].strip()
            if provider != "本地 Ollama" and not api_key.isascii():
                raise ValueError("API Key 含有非 ASCII 字符。请只粘贴服务商提供的密钥本身，不要包含“API Key：”等标签或中文标点。")
            messages = body.get("messages")
            embedding_model = str(body.get("embedding_model", "")).strip()
            inputs = body.get("input")
            if not endpoint or not model:
                raise ValueError("缺少 endpoint 或 model")
            if is_embedding_request:
                if not embedding_model or not isinstance(inputs, list) or not inputs or len(inputs) > 256:
                    raise ValueError("缺少 embedding_model 或有效的 input 列表（最多256条）")
                if any(not isinstance(item, str) or not item.strip() for item in inputs):
                    raise ValueError("input 必须是非空文本列表")
            elif not isinstance(messages, list) or not messages:
                raise ValueError("缺少 messages")
            if provider != "本地 Ollama" and not api_key:
                raise ValueError("该服务商需要 API Key")

            parsed_endpoint = urlparse(endpoint)
            if parsed_endpoint.scheme not in {"http", "https"} or not parsed_endpoint.netloc or parsed_endpoint.username or parsed_endpoint.password:
                raise ValueError("Endpoint 必须是有效的 http/https URL，不能包含用户名或密码")
            target = endpoint.rstrip("/")
            if is_embedding_request:
                if provider == "本地 Ollama":
                    target = ollama_embedding_target(endpoint)
                    request_body = {"model": embedding_model, "input": inputs}
                elif provider == "Azure OpenAI":
                    if "/openai/deployments/" in target:
                        target += "/embeddings?api-version=2024-10-21"
                    else:
                        target += f"/openai/deployments/{quote(embedding_model, safe='')}/embeddings?api-version=2024-10-21"
                    request_body = {"input": inputs}
                else:
                    if not target.endswith("/embeddings"):
                        target += "/embeddings"
                    request_body = {"model": embedding_model, "input": inputs}
            elif provider == "本地 Ollama":
                target = ollama_native_target(endpoint)
            elif provider == "Azure OpenAI":
                if "/openai/deployments/" in target:
                    target += "/chat/completions?api-version=2024-10-21"
                else:
                    target += f"/openai/deployments/{quote(model, safe='')}/chat/completions?api-version=2024-10-21"
            elif not target.endswith("/chat/completions"):
                target += "/chat/completions"
            if provider == "本地 Ollama":
                request_body = {
                    "model": model,
                    "messages": messages,
                    "stream": False,
                    "think": False,
                    "options": {"num_predict": int(body.get("max_tokens", 8192)), "temperature": temperature},
                }
            else:
                request_body = {
                    "model": model,
                    "messages": messages,
                    "stream": False,
                    "temperature": temperature,
                    "max_tokens": int(body.get("max_tokens", 8192)),
                }
            headers = {"Content-Type": "application/json"}
            if provider == "本地 Ollama":
                pass
            elif provider == "Azure OpenAI":
                headers["api-key"] = api_key
            elif api_key:
                headers["Authorization"] = "Bearer " + api_key
            request = urllib.request.Request(target, data=json.dumps(request_body).encode("utf-8"), headers=headers, method="POST")
            with urllib.request.urlopen(request, timeout=180) as response:
                upstream = json.loads(response.read().decode("utf-8"))
            if is_embedding_request:
                vectors = upstream.get("embeddings") if provider == "本地 Ollama" else [
                    item.get("embedding") for item in sorted(upstream.get("data") or [], key=lambda item: item.get("index", 0))
                ]
                if not isinstance(vectors, list) or len(vectors) != len(inputs) or any(not isinstance(vector, list) or not vector for vector in vectors):
                    raise RuntimeError("向量服务返回的数据格式不符合预期")
                write_json(self, {"vectors": vectors, "model": embedding_model})
                return
            content = extract_content(upstream)
            if not content:
                raise RuntimeError("上游模型没有返回 message.content")
            write_json(self, {"content": content, "model": model, "debug": {"thought": extract_thought(upstream)}})
        except urllib.error.HTTPError as error:
            detail = error.read().decode("utf-8", errors="replace")[:800]
            if error.code == 401:
                detail = "认证失败（HTTP 401）。请确认 API Key 来自该服务商的 API 控制台，而不是 ChatGPT 登录凭证；不要重复填写 Bearer；并检查服务商与 Endpoint 是否匹配。上游信息：" + detail
            write_json(self, {"error": f"上游模型 HTTP {error.code}: {detail}"}, 502)
        except urllib.error.URLError as error:
            write_json(self, {"error": f"无法连接模型 Endpoint：{error.reason}"}, 502)
        except (ValueError, TypeError, json.JSONDecodeError) as error:
            write_json(self, {"error": str(error)}, 400)
        except Exception as error:  # noqa: BLE001 - 将代理错误安全地返回给原型 UI
            write_json(self, {"error": str(error)}, 502)

    def log_message(self, format, *args):
        # 不打印 POST 请求内容，避免日志中出现用户输入或供应商信息。
        if self.path in {"/api/chat", "/api/embeddings"}:
            print("[model proxy] request handled")
        else:
            super().log_message(format, *args)

    def do_GET(self):
        route = urlparse(self.path)
        if route.path == "/api/archive/active":
            try:
                active = json.loads((ARCHIVE_DIR / "active.json").read_text(encoding="utf-8"))
                archive_path = ARCHIVE_DIR / f"{active['archiveId']}.html"
                source = archive_path.read_text(encoding="utf-8")
                marker = '<script id="yuan-chu-jing-archive" type="application/json">'
                payload = source.split(marker, 1)[1].split("</script>", 1)[0]
                payload = payload.replace("\\u003c", "<").replace("\\u003e", ">").replace("\\u0026", "&")
                write_json(self, json.loads(payload))
            except FileNotFoundError:
                write_json(self, {"archive": None})
            except (KeyError, ValueError, json.JSONDecodeError, IndexError) as error:
                write_json(self, {"error": f"本地存档无法读取：{error}"}, 500)
            return
        if route.path == "/api/archive/download":
            from urllib.parse import parse_qs
            archive_id = parse_qs(route.query).get("id", [""])[0]
            if not re.fullmatch(r"[a-zA-Z0-9_-]{8,80}", archive_id):
                self.send_error(400, "存档编号无效")
                return
            try:
                content = (ARCHIVE_DIR / f"{archive_id}.html").read_bytes()
            except FileNotFoundError:
                self.send_error(404, "存档不存在")
                return
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Disposition", f'attachment; filename="yuan-chu-jing-{archive_id}.html"')
            self.send_header("Content-Length", str(len(content)))
            self.end_headers()
            self.wfile.write(content)
            return
        super().do_GET()


if __name__ == "__main__":
    server = ThreadingHTTPServer((HOST, PORT), OriginHandler)
    print(f"原初之境原型运行于 http://{HOST}:{PORT}")
    print("模型请求通过本地 /api/chat 代理；停止服务请按 Ctrl+C")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n服务已停止")
    finally:
        server.server_close()
