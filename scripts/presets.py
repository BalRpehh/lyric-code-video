"""Loads resources/engine/presets.json and resolves 'extends' chains (deep merge)."""
import json, os, copy

PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'resources', 'engine', 'presets.json')


def _merge(base, over):
    out = copy.deepcopy(base)
    for k, v in over.items():
        if isinstance(v, dict) and isinstance(out.get(k), dict):
            out[k] = _merge(out[k], v)
        else:
            out[k] = copy.deepcopy(v)
    return out


def load():
    return json.load(open(PATH, encoding='utf-8'))


def names():
    return load()['order']


def resolve(name, data=None):
    data = data or load()
    P = data['presets']
    if name not in P:
        raise SystemExit(f"Unknown preset '{name}'. Available: {', '.join(data['order'])}")
    chain, cur = [], name
    while cur:
        chain.append(cur)
        cur = P[cur].get('extends')
        if cur in chain: raise SystemExit('preset extends loop at ' + cur)
    out = {}
    for n in reversed(chain):
        out = _merge(out, {k: v for k, v in P[n].items() if k != 'extends'})
    out['name'] = name
    return out
