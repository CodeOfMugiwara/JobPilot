import sys, json
from graphify.build import build_from_json
from graphify.cluster import score_all
from graphify.analyze import god_nodes, surprising_connections, suggest_questions
from graphify.report import generate
from pathlib import Path

extraction = json.loads(Path('graphify-out/.graphify_extract.json').read_text(encoding='utf-8'))
detection  = json.loads(Path('graphify-out/.graphify_detect.json').read_text(encoding='utf-8'))
analysis   = json.loads(Path('graphify-out/.graphify_analysis.json').read_text(encoding='utf-8'))

G = build_from_json(extraction)
communities = {int(k): v for k, v in analysis['communities'].items()}
cohesion = {int(k): v for k, v in analysis['cohesion'].items()}
tokens = {'input': extraction.get('input_tokens', 0), 'output': extraction.get('output_tokens', 0)}

# Community labels based on node analysis
labels = {
    0: "Core Architecture & Flows",
    1: "UI Design Mockups",
    2: "Backend Patterns & DB",
    3: "Profile Form Component",
    4: "Profile Page Logic",
    5: "Resume Upload Component",
    6: "PostHog & Next.js Setup",
    7: "UI Design System",
    8: "Auth Cookie Utils",
    9: "Profile Server Actions",
    10: "Auth Callback Handler",
    11: "PostHog Server Utils",
    12: "Proxy Config",
    13: "Resume Server Actions",
    14: "Home Page",
    15: "Login Page",
    16: "Resume Extract API",
    17: "Dashboard Page",
    18: "Find Jobs Page",
    19: "Agent Log Component",
    20: "Bottom CTA Component",
    21: "Features Component",
    22: "Hero Component",
    23: "Testimonial Component",
    24: "Footer Component",
    25: "Navbar Component",
    26: "Completion Indicator",
    27: "InsForge Server Utils",
    28: "Instrumentation Client",
    29: "Next.js Env Types",
    30: "Next.js Config",
    31: "App Layout",
    32: "Graphify Scripts",
    33: "Graphify Scripts",
    34: "InsForge Client Utils",
    35: "OpenAI Utils",
    36: "Type Definitions",
}

# Regenerate questions with real community labels
questions = suggest_questions(G, communities, labels)

report = generate(G, communities, cohesion, labels, analysis['gods'], analysis['surprises'], detection, tokens, '.', suggested_questions=questions)
Path('graphify-out/GRAPH_REPORT.md').write_text(report, encoding='utf-8')
Path('graphify-out/.graphify_labels.json').write_text(json.dumps({str(k): v for k, v in labels.items()}, ensure_ascii=False), encoding='utf-8')
print('Report updated with community labels')
