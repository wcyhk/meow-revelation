// Generated from 00GameDevs catalogue 6794c62f1577c924edf4d0fb53fd17ddd48d96c4cb665d552caca810d168b743.
export const effects=[
  {
    "id": "fireball",
    "name": {
      "zh": "熾焰火球",
      "en": "Blazing Fireball"
    },
    "category": "projectile",
    "description": {
      "zh": "火球拖著火尾向前飛，命中爆出弧光與火星，接觸處留下漸暗的裂紋。",
      "en": "A trailing fireball bursts into bright arcs and sparks, leaving fading cracks on contact."
    },
    "schools": [
      "fire"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "medium",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions",
      "setDirection",
      "render"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#ff823e",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "fe3081b4d82770c54f2e0cfc947f38db5d62e0ef0ae033a8f24cb6729a84a0ff"
  },
  {
    "id": "plasma-bolt",
    "name": {
      "zh": "電漿尖矢",
      "en": "Plasma Dart"
    },
    "category": "projectile",
    "description": {
      "zh": "亮白箭頭帶著藍色閃電往前飛，身後留下細小火花。",
      "en": "A bright arrow flies with blue lightning and tiny sparks behind it."
    },
    "schools": [],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions",
      "setDirection"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#73e3ff",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "c7363bbf461d0441ac6632cc77fb0fac73d52823fa83f0ead0d12ce93e8fc7a2"
  },
  {
    "id": "ice-shard",
    "name": {
      "zh": "霜晶飛矢",
      "en": "Frostcrystal Dart"
    },
    "category": "projectile",
    "description": {
      "zh": "六角冰陣凝聚霜晶飛矢高速破空，落地炸開綻放冰冠、星芒與蔓延地霜，最後碎成冰塵消散。",
      "en": "A frost circle forges a crystal dart that streaks across the air, erupts into an ice crown and spreading frost on impact, then melts into sparkling dust."
    },
    "schools": [
      "ice"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "low",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions",
      "seek",
      "aim",
      "recycle",
      "prewarm"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#4ee8ff",
        "format": "#RRGGBB",
        "meaning": "Primary color for the frost sigil, faceted crystal dart, helical ribbons, impact bloom crown, and glowing ground frost crater (default #4ee8ff preserves the authored glacial palette and automatically derives core highlight, mid body, and obsidian depth)."
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "type": "number",
        "min": 0.25,
        "max": 1,
        "default": 1,
        "meaning": "Decorative ice chip, ballistic shrapnel, cryo-vapor, and snowflake diamond dust density multiplier (0.25-1.00, default 1.00); main lance and bloom crown remain intact."
      },
      "intensity": {
        "type": "number",
        "min": 0.45,
        "max": 1.85,
        "default": 1.05,
        "meaning": "Overall luminance multiplier across the frost sigil, crystal lance, impact bloom crown, and glowing ground frost cracks (0.45-1.85, default 1.05)."
      },
      "crystalSharpness": {
        "type": "number",
        "min": 0.4,
        "max": 1.85,
        "default": 1.15,
        "meaning": "Crystal facet bevel contrast and specular sharpness multiplier on the lance and 18-spire bloom crown (0.40-1.85, default 1.15)."
      },
      "trailIntensity": {
        "type": "number",
        "min": 0,
        "max": 1.8,
        "default": 1,
        "meaning": "Helical frost ribbon, Mach bow wake, and ground rime trail intensity multiplier (0.00-1.80, default 1.00); 0 hides the flight wake."
      },
      "impactScale": {
        "type": "number",
        "min": 0.5,
        "max": 1.7,
        "default": 1,
        "meaning": "Independent scale multiplier for the impact crystal bloom crown and obsidian frost crater without altering flight distance (0.50-1.70, default 1.00)."
      },
      "glowIntensity": {
        "type": "number",
        "min": 0,
        "max": 2.2,
        "default": 1,
        "meaning": "Single-pass volumetric optical aura intensity around the frost sigil, flying dart, and impact core (0.00-2.20, default 1.00); 0 disables optical aura sprites."
      },
      "secondaryColor": {
        "type": "color",
        "default": "#8b5cf6",
        "format": "#RRGGBB",
        "meaning": "Independent accent color for the iridescent crystal dispersion rim, outer sigil aura, and secondary energy frost arcs (default #8b5cf6)."
      },
      "quality": {
        "enum": [
          "high",
          "medium",
          "low"
        ],
        "default": "high"
      }
    },
    "sha256": "803ddfe2d9236b2983ceb97c695299b8a4e250ca6fea3a1a7d3cea26820b28d4"
  },
  {
    "id": "arcane-missile",
    "name": {
      "zh": "符晶飛彈",
      "en": "Runic Crystal Missiles"
    },
    "category": "projectile",
    "description": {
      "zh": "三顆魔法水晶一邊繞圈一邊前進，身後拖著發光圖案。",
      "en": "Three magic crystals circle as they fly, trailing glowing shapes."
    },
    "schools": [
      "arcane"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions",
      "setDirection"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#c99aff",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      },
      "quantity": {
        "min": 1,
        "max": 6,
        "default": 3
      },
      "spread": {
        "min": 0.5,
        "max": 3,
        "default": 1
      }
    },
    "sha256": "ced2ec19df19aebe4ea93cd42279afeea55dce8cfa9017f8e147dc552617e0bf"
  },
  {
    "id": "continuous-beam",
    "name": {
      "zh": "繞絲光束",
      "en": "Threadwoven Beam"
    },
    "category": "beam",
    "description": {
      "zh": "細光線持續往前射，光絲繞著它轉，打中時冒出火花。",
      "en": "A steady beam has light swirling around it and sparks where it hits."
    },
    "schools": [],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions",
      "setEndpoints"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#ff6555",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "339a746961c4eb6f6c26ef16ef144021caa6c18c54ba2b6485f520abb424051d"
  },
  {
    "id": "pulse-beam",
    "name": {
      "zh": "環脈射線",
      "en": "Ringpulse Ray"
    },
    "category": "beam",
    "description": {
      "zh": "光線上亮起一顆顆光球，光圈沿著光線往前跑。",
      "en": "Glowing balls light up along a beam as rings travel forward."
    },
    "schools": [],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions",
      "setEndpoints"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#71e7dc",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      },
      "quantity": {
        "min": 1,
        "max": 8,
        "default": 4
      }
    },
    "sha256": "6b980dd02530c4f38c80ec23eb6b38633b6bc78078c06f0c5fea956287c39fad"
  },
  {
    "id": "charged-beam",
    "name": {
      "zh": "蓄能光炮",
      "en": "Charged Light Cannon"
    },
    "category": "beam",
    "description": {
      "zh": "先聚起亮光再持續發射，打中的地方不斷噴出亮光與光圈。",
      "en": "Light gathers before a steady blast fires, with flashes and rings where it hits."
    },
    "schools": [],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions",
      "setEndpoints"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#f6c76c",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "4b32b2d2e344e1f0b032f380c2b597f92491c4b359e3e5056a7b7649a903b026"
  },
  {
    "id": "arc-ray",
    "name": {
      "zh": "分岔雷流",
      "en": "Forked Lightning Stream"
    },
    "category": "beam",
    "description": {
      "zh": "藍白閃電連接兩端，小閃電在旁跳動，打中時炸出火花。",
      "en": "Blue-white lightning connects two ends, with little branches and sparks at the hit."
    },
    "schools": [
      "storm"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions",
      "setEndpoints"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#2878ff",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      },
      "quantity": {
        "min": 1,
        "max": 12,
        "default": 6
      }
    },
    "sha256": "3d8ed333daa8af8bfc3932c5e462c847f298fdbc781b745d9cc4f30338943afd"
  },
  {
    "id": "healing-field",
    "name": {
      "zh": "療光法陣",
      "en": "Healing Sigil"
    },
    "category": "area",
    "description": {
      "zh": "地上的魔法圖案一圈圈發光，小十字向上飄，適合補血時使用。",
      "en": "A magic pattern sends out rings of light and floating crosses for healing."
    },
    "schools": [
      "light"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#86e9b2",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "9e63dbcee743b22dcc7d5e5a200a1d55b6ea60c55e6c971cce3e6660c6db3696"
  },
  {
    "id": "burning-ground",
    "name": {
      "zh": "炎紋灼地",
      "en": "Flame-Etched Ground"
    },
    "category": "area",
    "description": {
      "zh": "地面裂縫發出紅光，火舌不斷冒出又散去，像正在燃燒。",
      "en": "Red cracks glow on the ground as flames keep rising and fading."
    },
    "schools": [
      "fire"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#ff914a",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "be7066be763daef65dcade042f65e23bee4a0c397075228f5a20a153cac6b64a"
  },
  {
    "id": "frost-field",
    "name": {
      "zh": "六芒霜陣",
      "en": "Sixfold Frost Sigil"
    },
    "category": "area",
    "description": {
      "zh": "雪花形的魔法圖案向外亮起，上方有小冰屑慢慢閃光。",
      "en": "A snowflake-shaped magic pattern lights outward, with ice sparkling above it."
    },
    "schools": [
      "ice"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#9bdfff",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "10ed9730655fc7c4556d5e57604962788098927fee8632d9fff667a9e03ae830"
  },
  {
    "id": "magic-barrier",
    "name": {
      "zh": "符網結界",
      "en": "Runic Mesh Barrier"
    },
    "category": "area",
    "description": {
      "zh": "半圓形光罩從地面升起，表面有發光格子與閃動的小方塊。",
      "en": "A half-round shield rises from the ground with glowing squares on its surface."
    },
    "schools": [
      "arcane"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#bba3ff",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "63d4eee8e1e1159c26d151c041e2d4657cebb6beae84a598edc3fb8f6c53d680"
  },
  {
    "id": "fire-explosion",
    "name": {
      "zh": "白熱炎爆",
      "en": "White-Hot Fireburst"
    },
    "category": "burst",
    "description": {
      "zh": "火球炸開並吹出一圈煙，火焰慢慢變成煙霧，留下小火星。",
      "en": "A fireball bursts with a ring of smoke, then cools into smoke and little embers."
    },
    "schools": [
      "fire"
    ],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#ff5c26",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "0c6580ed465b311f617927cfbccde3a2378729f3a50d80c65a90aafb6531e260"
  },
  {
    "id": "energy-burst",
    "name": {
      "zh": "雷弧綻爆",
      "en": "Lightning Arc Burst"
    },
    "category": "burst",
    "description": {
      "zh": "藍白亮光突然炸開，閃電向四周伸展，最後剩下零星電光。",
      "en": "Blue-white light bursts into branching lightning, then fades to scattered flashes."
    },
    "schools": [
      "storm"
    ],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#2878ff",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      },
      "quantity": {
        "min": 1,
        "max": 24,
        "default": 12
      }
    },
    "sha256": "39f6cbe53f3391739c4a53a89bda1b09a68817ac5ae05cbb30589e1b40a28fe6"
  },
  {
    "id": "shockwave",
    "name": {
      "zh": "揚塵震波",
      "en": "Dust-Raising Shockwave"
    },
    "category": "burst",
    "description": {
      "zh": "一圈塵土向外衝，捲起大片灰塵，小石頭再落回地面。",
      "en": "A ring of dust rushes outward, lifting clouds before small stones fall back down."
    },
    "schools": [],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#f0cf9d",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "780897f80b72180495a750e4ad24393f8dd3550fd8e44f1f91bd4e20be4306b0"
  },
  {
    "id": "ice-shatter",
    "name": {
      "zh": "裂晶霜爆",
      "en": "Shattering Frostburst"
    },
    "category": "burst",
    "description": {
      "zh": "冰柱先亮起裂紋，再炸成一塊塊飛散的小冰晶。",
      "en": "Cracks light up on ice pillars before they burst into flying ice pieces."
    },
    "schools": [
      "ice"
    ],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#b8e5ff",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      },
      "quantity": {
        "min": 1,
        "max": 18,
        "default": 9
      }
    },
    "sha256": "8ac404ad815b906c0d85fc7c2db02c0fcbf6d5d302b2cee8c7d1b0c18219509e"
  },
  {
    "id": "wind-vortex",
    "name": {
      "zh": "捲葉風旋",
      "en": "Leaf-Swept Vortex"
    },
    "category": "vortex",
    "description": {
      "zh": "旋風不停往上捲，葉子穿過中央，地面的灰塵也被捲進去。",
      "en": "Wind spirals upward, carrying leaves through its center and drawing in dust."
    },
    "schools": [
      "wind"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "medium",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#a4dfd1",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "341c7066de4f6a4e55f3adf07ddbf78d25c95641656f259f6f02533fbc43f16c"
  },
  {
    "id": "dust-devil",
    "name": {
      "zh": "飛砂風旋",
      "en": "Sand-Swept Vortex"
    },
    "category": "vortex",
    "description": {
      "zh": "一圈圈沙塵交錯往上捲，中央留著空隙，旁邊有砂石飛動。",
      "en": "Bands of sand spiral upward around an open center, with grit flying nearby."
    },
    "schools": [
      "sand"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#dcbb87",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "6e3c2faef3605046947aa944658180c79f7c59a6a9e554d58e35fc8d46b4b32d"
  },
  {
    "id": "fire-vortex",
    "name": {
      "zh": "捲焰風旋",
      "en": "Flame-Swept Vortex"
    },
    "category": "vortex",
    "description": {
      "zh": "橙色火焰繞圈往上捲，底下的煙塵也被火光照亮。",
      "en": "Orange flames spiral upward, lighting the dust and smoke below."
    },
    "schools": [
      "fire"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "medium",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#ff884b",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "80f5e34fa52b4ed907008aa5cb15601d2261577ca32fafc38503a42ff1743433"
  },
  {
    "id": "energy-vortex",
    "name": {
      "zh": "符環渦流",
      "en": "Runic Ring Vortex"
    },
    "category": "vortex",
    "description": {
      "zh": "發光帶繞圈往上捲，魔法圖案沿著中央的空隙流動。",
      "en": "Glowing bands spiral upward as magic symbols move around the open center."
    },
    "schools": [
      "arcane"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#bba5ff",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "6376f5f2484badae8bd58143d82d109e844d945c99ef28fab8f1e1dfccf06a40"
  },
  {
    "id": "smoke-column",
    "name": {
      "zh": "湧升煙柱",
      "en": "Billowing Smoke Column"
    },
    "category": "smoke",
    "description": {
      "zh": "一團團煙往上冒，越高越散，也慢慢變淡。",
      "en": "Puffs of smoke rise, spread out and fade as they climb."
    },
    "schools": [],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#aeb9cb",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "96046754aa39e104655f947d42c66d8de43c8f3ace2b6d2bf8a9f812f887f164"
  },
  {
    "id": "ground-fog",
    "name": {
      "zh": "貼地薄霧",
      "en": "Ground-Hugging Mist"
    },
    "category": "smoke",
    "description": {
      "zh": "薄霧貼著地面鋪開，讓場景有神祕感，也能遮住低處。",
      "en": "Low fog spreads across the ground, adding mystery and hiding low areas."
    },
    "schools": [],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#a6c9ca",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "43a04bd567b33056edaf721532d5495264ed8ea72e5580a654b991dea5d7cffd"
  },
  {
    "id": "steam-jet",
    "name": {
      "zh": "沖天汽柱",
      "en": "Rising Steam Jet"
    },
    "category": "smoke",
    "description": {
      "zh": "一股細長蒸汽快速往上衝，到頂端後散成薄霧。",
      "en": "A narrow jet of steam shoots upward and spreads into mist at the top."
    },
    "schools": [
      "water"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#d1dfe8",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "a69cf95b6b92cf23849b48dfa90a03529cbabd3384a927d0abb499394700d2c2"
  },
  {
    "id": "smoke-puff",
    "name": {
      "zh": "驟散煙團",
      "en": "Dispersing Smoke Puff"
    },
    "category": "smoke",
    "description": {
      "zh": "一團煙快速膨脹再散去，適合出現、消失或落地時使用。",
      "en": "A puff swells and fades, useful when something appears, vanishes or lands."
    },
    "schools": [],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#b1afc8",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "14dfbc44e8d38e698c15444d07da44b506fc7675251cb303fafe260220505fac"
  },
  {
    "id": "flame-surge",
    "name": {
      "zh": "翻湧炎潮",
      "en": "Surging Flame Tide"
    },
    "category": "burst",
    "description": {
      "zh": "大片火焰像扇子一樣往上翻，邊緣散成小火星。",
      "en": "A wide fan of flames rolls upward, breaking into little embers at the edges."
    },
    "schools": [
      "fire"
    ],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#ff823e",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      },
      "quantity": {
        "min": 1,
        "max": 10,
        "default": 5
      }
    },
    "sha256": "fed611406ce1abfad3df2f91527a6b3c1dedb38209f7288a3548568a9f041cce"
  },
  {
    "id": "frost-wheel",
    "name": {
      "zh": "晶齒冰輪",
      "en": "Crystal-Toothed Ice Wheel"
    },
    "category": "projectile",
    "description": {
      "zh": "帶著尖冰齒的冰輪快速旋轉，後面掉落細霜。",
      "en": "An ice wheel with sharp teeth spins quickly and leaves frost behind."
    },
    "schools": [
      "ice"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions",
      "setDirection"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#a9dfff",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "6dd05bd047294847059051cc982fdde235233c84a637f95cde177d9fd471481f"
  },
  {
    "id": "arcane-matrix",
    "name": {
      "zh": "浮符矩陣",
      "en": "Floating Rune Matrix"
    },
    "category": "area",
    "description": {
      "zh": "方格魔法圖案一格格連起來，空中的符號上下移動、重新排隊。",
      "en": "A square magic pattern connects piece by piece while floating symbols rearrange."
    },
    "schools": [
      "arcane"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#bd9aff",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      },
      "quantity": {
        "min": 1,
        "max": 18,
        "default": 9
      }
    },
    "sha256": "b91f69829494cc2c8d5b736ef928ece6cd93d9634ed0b5f5cb5869b23d5b5b1a"
  },
  {
    "id": "thunder-strike",
    "name": {
      "zh": "渦雷落擊",
      "en": "Vortex Lightning Strike"
    },
    "category": "burst",
    "description": {
      "zh": "上方先聚起電光，再劈下藍白閃電，打中地面時炸出火花。",
      "en": "Light gathers above, then blue-white lightning strikes the ground with sparks."
    },
    "schools": [
      "storm"
    ],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#2878ff",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "8abd775f05004aa3302bd48e4a02c26bcad38a82a88ce9aec6009b9f7e4cdaa6"
  },
  {
    "id": "radiant-beam",
    "name": {
      "zh": "日輪輝柱",
      "en": "Solar Halo Beam"
    },
    "category": "beam",
    "description": {
      "zh": "圓形印記不斷射出明亮光柱，打中的地方像花瓣一樣綻開。",
      "en": "A round symbol fires a steady pillar of light with petal-like flashes where it hits."
    },
    "schools": [
      "light"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions",
      "setEndpoints"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#ffe3a0",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "6a1f8ee7ef5ae96d055d4c4faa16997392470ab9be8a911b871b86165151ed12"
  },
  {
    "id": "binding-curse",
    "name": {
      "zh": "鉤咒縛陣",
      "en": "Hooked Binding Sigil"
    },
    "category": "area",
    "description": {
      "zh": "鉤子形的魔法圖案亮起，彎曲光帶輪流收緊，像要把人綁住。",
      "en": "Hook-shaped magic marks glow while curved bands tighten like a binding spell."
    },
    "schools": [
      "dark"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#ae7be5",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      },
      "quantity": {
        "min": 1,
        "max": 6,
        "default": 3
      }
    },
    "sha256": "e6ab23b4074c1c05b4e80d1b974fc6861cfc403780cdb3c6c2a421c02a3b830b"
  },
  {
    "id": "thorn-crown",
    "name": {
      "zh": "棘蔓綻冠",
      "en": "Thornvine Blossom Crown"
    },
    "category": "area",
    "description": {
      "zh": "地上的魔法圖案長出帶刺藤蔓，葉子張開，花朵跟著亮起。",
      "en": "Thorny vines grow from a magic pattern, opening leaves and glowing flowers."
    },
    "schools": [
      "nature"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#88d49a",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      },
      "quantity": {
        "min": 1,
        "max": 8,
        "default": 4
      }
    },
    "sha256": "c235036f5c4768379876496fa1003548e2dcb46485c5270cd1bb9157f4711504"
  },
  {
    "id": "shadow-glaive",
    "name": {
      "zh": "殘影弧刃",
      "en": "Afterimage Glaive"
    },
    "category": "projectile",
    "description": {
      "zh": "彎曲光刃旋轉著向前衝，身後留下幾道影子，再碎開消失。",
      "en": "A curved blade twists forward, leaving shadows that break apart and vanish."
    },
    "schools": [
      "shadow"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions",
      "setDirection"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#a28bce",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "971b2a69089cee0f1b85068e36a182ea1a03b60f433e130d87e6212469b534a2"
  },
  {
    "id": "tidal-surge",
    "name": {
      "zh": "翻浪衝潮",
      "en": "Breaking Tidal Surge"
    },
    "category": "burst",
    "description": {
      "zh": "一道水浪向外推進，浪頭往前翻，邊緣散成泡沫和水滴。",
      "en": "A wave rolls outward, breaking into foam and droplets along its edge."
    },
    "schools": [
      "water"
    ],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#66cddd",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "f9360ecd668ca298c336992914fab32334175fa6dc915a78d16f5e2e5f8451fa"
  },
  {
    "id": "quicksand-seal",
    "name": {
      "zh": "聚砂咒印",
      "en": "Sand-Gathering Sigil"
    },
    "category": "area",
    "description": {
      "zh": "三角魔法圖案裡的沙堆輪流升起、崩落，周圍細沙往內流。",
      "en": "Sand piles rise and collapse inside a magic triangle as nearby sand flows inward."
    },
    "schools": [
      "sand"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#dfba7c",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      },
      "quantity": {
        "min": 1,
        "max": 6,
        "default": 3
      }
    },
    "sha256": "35c353482c441ff7c0a6a0a21502286f8d04a8589b807f3bd2be7e9361669a9c"
  },
  {
    "id": "astral-convergence",
    "name": {
      "zh": "星環聚爆",
      "en": "Astral Ring Detonation"
    },
    "category": "burst",
    "description": {
      "zh": "星光繞圈聚到中央，縮成一團後炸開，留下閃亮的光痕。",
      "en": "Starlight circles inward, squeezes together and bursts into bright trails."
    },
    "schools": [
      "astral"
    ],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#c1b8ff",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      },
      "quantity": {
        "min": 1,
        "max": 20,
        "default": 10
      }
    },
    "sha256": "f563c880e3847076f2e12b65910e784f94432ec3a2ec92a355975ebe16c59004"
  },
  {
    "id": "spiral-gale",
    "name": {
      "zh": "旋流風矛",
      "en": "Spiraling Wind Spear"
    },
    "category": "projectile",
    "description": {
      "zh": "旋轉的風像長矛往前衝，身後的風痕慢慢變細、消失。",
      "en": "Spinning wind rushes forward like a spear, leaving a trail that narrows and fades."
    },
    "schools": [
      "wind"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions",
      "setDirection"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#b4e5d5",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "b67e282a05975181aad27a9585da34df5341ed3017670b18292bcbe567093e93"
  },
  {
    "id": "venom-pool",
    "name": {
      "zh": "沸泡毒陣",
      "en": "Bubbling Venom Sigil"
    },
    "category": "area",
    "description": {
      "zh": "地上的綠色魔法圖案冒出毒泡，泡泡破掉後散出小波紋與毒霧。",
      "en": "A green magic pattern bubbles with poison, making ripples and low mist as bubbles pop."
    },
    "schools": [
      "poison"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "medium",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#acdc6f",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      },
      "quantity": {
        "min": 1,
        "max": 14,
        "default": 7
      }
    },
    "sha256": "49db3aff545a972084b18af859e589a1f816e01b4e7885bf4f3777903e8cf4a4"
  },
  {
    "id": "magma-fissure",
    "name": {
      "zh": "熔脈地裂",
      "en": "Molten Vein Fissure"
    },
    "category": "burst",
    "description": {
      "zh": "地面一路裂開發亮，石片被頂起再落下，最後只剩零星火光。",
      "en": "Glowing cracks spread along the ground, lifting stones before fading to small embers."
    },
    "schools": [
      "fire"
    ],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#ff823e",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      },
      "quantity": {
        "min": 1,
        "max": 26,
        "default": 13
      }
    },
    "sha256": "69411cf579a77fc3864e644b2e09d159a905b8d8dd4f56a52e94b13ede4227a0"
  },
  {
    "id": "prism-guard",
    "name": {
      "zh": "稜晶護壁",
      "en": "Prismatic Crystal Bulwark"
    },
    "category": "shield",
    "description": {
      "zh": "幾片水晶盾拼成彎曲護牆，停止使用後再一片片收回。",
      "en": "Crystal shield pieces form a curved wall, then fold away one by one when stopped."
    },
    "schools": [
      "light"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#73e3ff",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      },
      "quantity": {
        "min": 1,
        "max": 7,
        "default": 7
      }
    },
    "sha256": "e01121af65c905457bc03f6ea73044a37f0c133d64df1bc17a3d0d973839c650"
  },
  {
    "id": "prism-parry",
    "name": {
      "zh": "稜晶瞬擋",
      "en": "Prismatic Crystal Block"
    },
    "category": "shield",
    "description": {
      "zh": "一道亮線突然閃過，小片水晶盾擋下一擊，散出碎光後消失。",
      "en": "A bright line flashes as a small crystal shield blocks a hit and scatters light."
    },
    "schools": [
      "light"
    ],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#ffe3a0",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      },
      "quantity": {
        "min": 1,
        "max": 4,
        "default": 4
      }
    },
    "sha256": "2401a1f9effeaa0b7336c5fceabd40e42f8a7c8a89c701f2b3836bdc5edd8a2a"
  },
  {
    "id": "astral-gate",
    "name": {
      "zh": "星紋之門",
      "en": "Gate of Astral Tracery"
    },
    "category": "portal",
    "description": {
      "zh": "發光門框一段段展開，門內星光流動，停止使用後慢慢關上。",
      "en": "A glowing doorway opens piece by piece, with flowing stars inside, then closes when stopped."
    },
    "schools": [
      "astral"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#c1b8ff",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "5b049aca9598fea56eae12ee3be598241bbb00d4de82bbf2956ca9b96840180c"
  },
  {
    "id": "soul-siphon",
    "name": {
      "zh": "暗能汲流",
      "en": "Dark Energy Siphon"
    },
    "category": "beam",
    "description": {
      "zh": "一股股黑暗魔力從目標流回使用者，停止後把剩下的魔力收完。",
      "en": "Streams of dark magic flow back from the target and finish draining when stopped."
    },
    "schools": [
      "dark"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions",
      "setEndpoints"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#a883e8",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      },
      "quantity": {
        "min": 1,
        "max": 18,
        "default": 9
      }
    },
    "sha256": "77618927d42f84961c63891dee09db3a100162c46af61159f04bd2d813de8efa"
  },
  {
    "id": "revival-bloom",
    "name": {
      "zh": "生機光綻",
      "en": "Vitality Blossom"
    },
    "category": "burst",
    "description": {
      "zh": "柔光從低處聚起，再像花朵往上綻放，適合復活或補血。",
      "en": "Soft light gathers low down and blooms upward like a flower for revival or healing."
    },
    "schools": [
      "nature",
      "light"
    ],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#ff8fbd",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      },
      "quantity": {
        "min": 1,
        "max": 28,
        "default": 14
      }
    },
    "sha256": "8a628f46188bb85273552aa6debbe691dd1679e6fb45c2179d7a79939cbe71ab"
  },
  {
    "id": "frost-lance-rain",
    "name": {
      "zh": "霜矛落陣",
      "en": "Falling Frost Spear Array"
    },
    "category": "burst",
    "description": {
      "zh": "冰槍從空中接連落下，碰地後碎成小冰塊，霜痕再慢慢消失。",
      "en": "Ice spears fall one after another, shatter on landing and leave fading frost."
    },
    "schools": [
      "ice"
    ],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#a9dfff",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      },
      "quantity": {
        "min": 1,
        "max": 18,
        "default": 9
      },
      "spread": {
        "min": 0.5,
        "max": 3,
        "default": 1
      }
    },
    "sha256": "e99c0029f7ed9457c98edbba1c324af38941985544c266ecdbc3d4c1689032f5"
  },
  {
    "id": "venom-stream",
    "name": {
      "zh": "濺蝕毒流",
      "en": "Corrosive Venom Jet"
    },
    "category": "beam",
    "description": {
      "zh": "毒液往目標噴去，途中濺出水滴，停止後剩下的毒液會流完。",
      "en": "Poison sprays toward a target with splashing drops, finishing its flow when stopped."
    },
    "schools": [
      "poison"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions",
      "setEndpoints"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#acdc6f",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      },
      "quantity": {
        "min": 1,
        "max": 16,
        "default": 8
      }
    },
    "sha256": "32778af3deeeb7805d40c18361c5d351f3e8f8d0683acd00aca37923505dc41f"
  },
  {
    "id": "painterly-grass",
    "name": {
      "zh": "風拂草地",
      "en": "Windswept Meadow"
    },
    "category": "environment",
    "description": {
      "zh": "像畫筆畫出的草地，點綴白色小花，草尖和花朵會隨風輕輕擺動。",
      "en": "Painted-looking grass dotted with white flowers sways gently in the wind."
    },
    "schools": [
      "nature"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#829544",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.75
      }
    },
    "sha256": "7d8af473fde02c97bd8f8020d0c3900c16f7629d026e43397a41ebac0f6f2159"
  },
  {
    "id": "dimensional-rend",
    "name": {
      "zh": "裂空碎斬",
      "en": "Rift-Shattering Slashes"
    },
    "category": "area",
    "description": {
      "zh": "刀光劃過時，背景像碎玻璃一樣錯開、散開，再慢慢恢復。",
      "en": "A slash makes the background split like broken glass, spread apart and slowly return."
    },
    "schools": [
      "astral"
    ],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#729dff",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 4,
        "default": 2
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.3
      },
      "quantity": {
        "min": 1,
        "max": 32,
        "default": 18
      },
      "spread": {
        "min": 0.5,
        "max": 4,
        "default": 2
      },
      "panelCount": {
        "min": 0,
        "max": 32,
        "default": 9
      }
    },
    "sha256": "2528e2fcf5ca7f8521b29dc258a65d17b1b91ccf0c20d6093903742802f056db"
  },
  {
    "id": "black-hole",
    "name": {
      "zh": "渦光黑洞",
      "en": "Luminous Vortex Black Hole"
    },
    "category": "area",
    "description": {
      "zh": "黑洞周圍的亮光不斷往內捲，後面的景物也像被吸力拉彎。",
      "en": "Light spirals into a black hole while the scenery behind it appears to bend."
    },
    "schools": [
      "astral"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "medium",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#ffab42",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 12,
        "default": 6
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 4,
        "default": 2
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 1
      }
    },
    "sha256": "12f10b854f8afe4e6b086d428fa96c787b60fd4375decb35c0652a3f8fd37c60"
  },
  {
    "id": "azure-sweep",
    "name": {
      "zh": "蒼刃迴斬",
      "en": "Azure Blade Sweep"
    },
    "category": "area",
    "description": {
      "zh": "藍白刀光掃出接近一整圈，停留一下後，尾巴追上前端並消失。",
      "en": "A blue-white slash sweeps almost a full circle, pauses, then closes from tail to tip."
    },
    "schools": [
      "arcane"
    ],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#2878ff",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "ec1fe8909a81fff5eab804b7b01fd19c33ed03dc0c2c86cb73dac79801de55b2"
  },
  {
    "id": "weapon-smear",
    "name": {
      "zh": "流光刃影",
      "en": "Gleaming Blade Trail"
    },
    "category": "area",
    "description": {
      "zh": "揮劍時留下透明的藍色光痕，停手後很快消失。",
      "en": "Swinging a sword leaves a see-through blue trail that quickly fades when you stop."
    },
    "schools": [
      "arcane"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions",
      "attachWeapon",
      "detachWeapon"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#2878ff",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 1,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "dccd1ee0a102d4ee93efe50ea5cd0545423eb59fcccdada0d04590ebc7fa3adb"
  },
  {
    "id": "spatial-sweep",
    "name": {
      "zh": "裂空迴斬",
      "en": "Riftblade Sweep"
    },
    "category": "area",
    "description": {
      "zh": "透明刀光掃過一圈，後面的景物被拉扯、錯開，再跟著刀光消失。",
      "en": "A clear curved slash stretches and shifts the scenery behind it, then fades away."
    },
    "schools": [
      "astral"
    ],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "medium",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#e9f5ff",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "cb4f5d28c37fd84c569ae81c113beb504472b120609176ecd7e5973a918082ba"
  },
  {
    "id": "spatial-smear",
    "name": {
      "zh": "裂空刃影",
      "en": "Riftblade Trail"
    },
    "category": "area",
    "description": {
      "zh": "揮劍時留下透明光痕，讓後面的景物跟著拉彎，停手後很快消失。",
      "en": "A sword swing leaves a clear trail that bends the view behind it and quickly fades."
    },
    "schools": [
      "astral"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "medium",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions",
      "attachWeapon",
      "detachWeapon"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#e9f5ff",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 1,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "b2fc5a0570efd18d3ba4d86c71bf4f611bbb12e53c8a46f5c22de46014c8dde4"
  },
  {
    "id": "darkchain-detonation",
    "name": {
      "zh": "闇鏈崩陣",
      "en": "Darkchain Sigil Rupture"
    },
    "category": "area",
    "description": {
      "zh": "魔法陣把鎖鏈和煙吸向黑球，黑球縮小後炸開，震散鎖鏈並噴出紅紫閃電。",
      "en": "Magic circles draw chains and smoke toward a dark ball, which shrinks and bursts with red-purple lightning."
    },
    "schools": [
      "dark"
    ],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#8300ff",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "cfa54131b2ae4f605d5273c4a87859f6733441bdc20a0bb8b5e3c621a2b63a60"
  },
  {
    "id": "electric-magic-arrow-strike",
    "name": {
      "zh": "金刃雷矢",
      "en": "Golden-Bladed Lightning Arrow"
    },
    "category": "projectile",
    "description": {
      "zh": "金色箭身纏著閃電往前飛，打中時炸出雷光與兩道光圈。",
      "en": "A golden arrow flies wrapped in lightning, bursting into flashes and two rings on impact."
    },
    "schools": [
      "storm"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions",
      "setDirection"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#ffd36a",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "1f6da34782cb0ade2a487fd61ea9e3997c3066585b7c3d69bc38046d486d07f5"
  },
  {
    "id": "golden-chain-rain",
    "name": {
      "zh": "金鏈驟雨",
      "en": "Golden Chain Rain"
    },
    "category": "area",
    "description": {
      "zh": "金鏈連落三波，箭頭插地炸出金色碎片；地裂散出柔光，碎片沿裂縫緩緩浮起。",
      "en": "Golden chains fall in three waves, bursting into gold shards on contact; glowing cracks release slowly rising fragments."
    },
    "schools": [
      "light"
    ],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#ffd166",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      },
      "spriteChains": {
        "type": "boolean",
        "default": true,
        "meaning": "Axis-aligned sprite chain links with animated liquid patterns and endpoint clipping; reduces geometry, approximates close-up depth."
      },
      "quantity": {
        "min": 1,
        "max": 12,
        "default": 8
      },
      "spread": {
        "min": 0.5,
        "max": 2,
        "default": 1
      },
      "textureDensity": {
        "min": 0.25,
        "max": 3,
        "default": 0.7
      },
      "crackBloom": {
        "min": 0,
        "max": 5,
        "default": 0.15,
        "meaning": "Crack-local soft bloom strength multiplier; 0 disables the outer glow, 0.15 is the default, 1 is the original full strength, 5 is maximum. Does not change crack core, particles, source ripples or timeline."
      },
      "crackBloomSpread": {
        "min": 0.25,
        "max": 3,
        "default": 1,
        "meaning": "Width multiplier of crack-local soft glow, default 1, 0.25–3. Independent of strength; 0.20 local units at 1, scaled by size. Rising crack chips travel twice the previous height over the same lifetime."
      }
    },
    "sha256": "0223c7b6ea716acb65155b88a137da710b8b708d541dc0c4f648d3d7a252e29d"
  },
  {
    "id": "billowing-airburst",
    "name": {
      "zh": "烈焰空爆",
      "en": "Billowing Airburst"
    },
    "category": "burst",
    "description": {
      "zh": "火球在空中炸開，粗大的煙尾往四周噴出，火焰慢慢變成煙霧散去。",
      "en": "A fireball bursts in midair with thick smoke trails, then cools into fading smoke."
    },
    "schools": [
      "fire"
    ],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions",
      "prewarm"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#ff7a24",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      },
      "quantity": {
        "min": 2,
        "max": 6,
        "default": 4
      }
    },
    "sha256": "bae274bb9426cfb7abc599b0578c885742cff0d7effdfba15cbd5467f32aaed7"
  },
  {
    "id": "spell-indicator-circle",
    "name": {
      "zh": "紅色圓形預警",
      "en": "Red Circle Spell Indicator"
    },
    "category": "area",
    "description": {
      "zh": "紅色圓圈標出危險區，顏色慢慢填滿提醒攻擊將到，倒數結束後消失。",
      "en": "A red circle marks danger and fills as an attack approaches, disappearing when the countdown ends."
    },
    "schools": [
      "arcane"
    ],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "reset",
      "dispose",
      "setOptions",
      "setProgress"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#ff303e",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 20,
        "default": 3,
        "units": "local-scene-units",
        "meaning": "radius"
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1,
        "meaning": "decorative-flow-strength"
      },
      "warningDuration": {
        "type": "number",
        "min": 0.1,
        "max": 30,
        "default": 2,
        "units": "seconds"
      },
      "progressMode": {
        "type": "enum",
        "enum": [
          "auto",
          "manual"
        ],
        "default": "auto"
      }
    },
    "sha256": "1f4d1f287ce9887e7656198541edaf4dee4680588b49ec9a34ef7b7fd4b7644a"
  },
  {
    "id": "spell-indicator-sector",
    "name": {
      "zh": "紅色扇形預警",
      "en": "Red Sector Spell Indicator"
    },
    "category": "area",
    "description": {
      "zh": "紅色扇形標出攻擊方向，顏色慢慢填滿提醒攻擊將到，大小和角度能調整。",
      "en": "A red fan marks an attack direction and fills as it approaches. Its size and angle can change."
    },
    "schools": [
      "arcane"
    ],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "reset",
      "dispose",
      "setOptions",
      "setProgress"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#ff303e",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 20,
        "default": 3,
        "units": "local-scene-units",
        "meaning": "radius"
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1,
        "meaning": "decorative-flow-strength"
      },
      "angleDeg": {
        "type": "number",
        "min": 5,
        "max": 360,
        "default": 90,
        "units": "degrees"
      },
      "warningDuration": {
        "type": "number",
        "min": 0.1,
        "max": 30,
        "default": 2,
        "units": "seconds"
      },
      "progressMode": {
        "type": "enum",
        "enum": [
          "auto",
          "manual"
        ],
        "default": "auto"
      }
    },
    "sha256": "aa0f1fe63d5c62986837583f5909b7bc153b7797accccc4352a0b772cd91a7fa"
  },
  {
    "id": "spell-indicator-rectangle",
    "name": {
      "zh": "紅色長方形預警",
      "en": "Red Rectangle Spell Indicator"
    },
    "category": "area",
    "description": {
      "zh": "紅色長方形標出危險區，可從一端或中央向兩側填滿，提醒攻擊將到。",
      "en": "A red rectangle marks danger, filling from one end or from the center toward both sides before an attack."
    },
    "schools": [
      "arcane"
    ],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "reset",
      "dispose",
      "setOptions",
      "setProgress"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#ff303e",
        "format": "#RRGGBB"
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1,
        "meaning": "decorative-flow-strength"
      },
      "warningDuration": {
        "type": "number",
        "min": 0.1,
        "max": 30,
        "default": 2,
        "units": "seconds"
      },
      "progressMode": {
        "type": "enum",
        "enum": [
          "auto",
          "manual"
        ],
        "default": "auto"
      },
      "length": {
        "type": "number",
        "min": 0.25,
        "max": 20,
        "default": 6,
        "units": "local-scene-units"
      },
      "width": {
        "type": "number",
        "min": 0.25,
        "max": 20,
        "default": 3,
        "units": "local-scene-units"
      },
      "fillMode": {
        "type": "enum",
        "enum": [
          "forward",
          "center-out"
        ],
        "default": "forward"
      }
    },
    "sha256": "96a957c4d4b4253f42c6411044563098b9a0115c804c17d2506088ccd4921c8a"
  },
  {
    "id": "sacred-relic-descent",
    "name": {
      "zh": "聖遺物・治癒降臨",
      "en": "Sacred Relic Descent"
    },
    "category": "area",
    "description": {
      "zh": "多層白金法陣旋轉，三角錐砸地揚石，每兩秒推出水紋光波與中段煙浪。",
      "en": "A layered white-gold magic circle turns as a triangular pyramid lands with flying rocks, followed by flowing waves and raised smoke every two seconds."
    },
    "schools": [
      "light"
    ],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions",
      "setObject"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#f5cc75",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      },
      "spread": {
        "min": 0.5,
        "max": 1.5,
        "default": 1
      }
    },
    "sha256": "54fd3ffa39d16a4599cb16d4eb169d1d729d71c77779beb32a865d4d73fb2222"
  },
  {
    "id": "impact-frame",
    "name": {
      "zh": "衝擊幀",
      "en": "Impact Frame"
    },
    "category": "screen",
    "description": {
      "zh": "命中時閃過黑白剪影與星芒，收暗後炸出大片爆光，讓重擊更有力。",
      "en": "Flash comic silhouettes and stars on a hit, then erupt from darkness into a powerful final blast."
    },
    "schools": [],
    "type": "postprocess",
    "playback": "triggered-sequence",
    "level": "high",
    "methods": [
      "trigger",
      "setCenter",
      "setDirection",
      "setSubjects",
      "setSubjectMask",
      "prewarm",
      "update",
      "reset",
      "setOptions",
      "setSize",
      "render",
      "dispose"
    ],
    "parameters": {
      "threshold": {
        "type": "number",
        "min": 0,
        "max": 1,
        "default": 0.5
      },
      "softness": {
        "type": "number",
        "min": 0,
        "max": 1,
        "default": 0.05
      },
      "strokeLength": {
        "type": "number",
        "min": 0,
        "max": 1,
        "default": 0.65
      },
      "inkDensity": {
        "type": "number",
        "min": 0,
        "max": 1,
        "default": 0.65
      },
      "backgroundSuppression": {
        "type": "number",
        "min": 0,
        "max": 1,
        "default": 0.35
      },
      "starSize": {
        "type": "number",
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "starStrength": {
        "type": "number",
        "min": 0,
        "max": 1,
        "default": 1
      },
      "sequence": {
        "type": "array",
        "minItems": 1,
        "default": [
          {
            "pose": "silhouette",
            "mode": "inverted",
            "durationMs": 66.66666666666667,
            "intensity": 1
          },
          {
            "pose": "tear",
            "mode": "monochrome",
            "durationMs": 66.66666666666667,
            "intensity": 1
          },
          {
            "pose": "burst",
            "mode": "inverted",
            "durationMs": 66.66666666666667,
            "intensity": 1
          },
          {
            "pose": "clean",
            "mode": "monochrome",
            "durationMs": 33.333333333333336,
            "intensity": 1
          },
          {
            "pose": "release",
            "mode": "inverted",
            "durationMs": 33.333333333333336,
            "intensity": 1
          },
          {
            "pose": "detonate",
            "mode": "inverted",
            "durationMs": 66.66666666666667,
            "intensity": 1
          },
          {
            "pose": "shock",
            "mode": "monochrome",
            "durationMs": 66.66666666666667,
            "intensity": 1
          }
        ],
        "items": {
          "pose": {
            "enum": [
              "silhouette",
              "tear",
              "burst",
              "cut",
              "echo",
              "clean",
              "release",
              "detonate",
              "shock"
            ]
          },
          "mode": {
            "enum": [
              "monochrome",
              "inverted",
              "original"
            ]
          },
          "durationMs": {
            "type": "number",
            "exclusiveMinimum": 0
          },
          "intensity": {
            "type": "number",
            "min": 0,
            "max": 1
          }
        }
      }
    },
    "sha256": "047f1e2b5f8bd28140b6c75d4b0888451c7db8409eacf5ea845657503023c37e"
  },
  {
    "id": "verdant-restoration",
    "name": {
      "zh": "森光治癒",
      "en": "Verdant Restoration"
    },
    "category": "area",
    "description": {
      "zh": "自然系治癒特效，綠色柔光與飄葉環繞目標，呈現持續恢復的狀態。",
      "en": "A nature-themed healing effect with soft green light and drifting leaves around a target, showing ongoing recovery."
    },
    "schools": [
      "nature"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "medium",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions",
      "render",
      "prepareRender",
      "setLayer"
    ],
    "parameters": {
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      }
    },
    "sha256": "245234e9815f2434071c978cb4ce9ecbd22b4fdde6add5753e9dd79f199fe388"
  },
  {
    "id": "aegis-weave",
    "name": {
      "zh": "織光護盾",
      "en": "Aegis Weave"
    },
    "category": "shield",
    "description": {
      "zh": "魔法護盾特效，透明藍色護罩環繞目標，呈現受到保護的狀態。",
      "en": "A magic shield effect with a clear blue barrier around a target, showing a protected state."
    },
    "schools": [
      "arcane"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "medium",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions",
      "render",
      "prepareRender",
      "setLayer"
    ],
    "parameters": {
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      }
    },
    "sha256": "32a26f0677784c22b048c5267ebc345cf05eb4b4b55e179d2a48f419bb1e65db"
  },
  {
    "id": "sustained-arc",
    "name": {
      "zh": "連續雷流",
      "en": "Sustained Arc"
    },
    "category": "beam",
    "description": {
      "zh": "持續雷電特效，分岔電流連接施放端與目標，適合表現持續電擊。",
      "en": "A sustained lightning effect with branching currents linking the source to a target, suited to ongoing electric attacks."
    },
    "schools": [
      "storm"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "medium",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions",
      "setEndpoints",
      "render",
      "prepareRender",
      "setLayer"
    ],
    "parameters": {
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      }
    },
    "sha256": "9e2181f7c4c535c231ab69366605189a90776d1559e0386300ad82e0b5cf76c7"
  },
  {
    "id": "starblade-cataclysm",
    "name": {
      "zh": "星劍焚界",
      "en": "Starblade Cataclysm"
    },
    "category": "beam",
    "description": {
      "zh": "劍化成金色星光，升空聚成四瓣核心，再射出光束燒開熔岩裂谷。",
      "en": "A sword becomes golden stars, gathers into a four-petal core, then fires a beam that burns a lava trench."
    },
    "schools": [
      "light",
      "fire"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "medium",
    "methods": [
      "update",
      "stop",
      "reset",
      "dispose",
      "setOptions",
      "setObject",
      "setSweepPath"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#ffd35a",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      }
    },
    "sha256": "89213787f21465008fc5f3992c437461906692b25d8ecaa51d3600578f4b2647"
  },
  {
    "id": "starblade-explosion",
    "name": {
      "zh": "星焰爆破",
      "en": "Starfire Explosion"
    },
    "category": "burst",
    "description": {
      "zh": "白熱火光瞬間炸開，拋出碎石與火星，留下裂紋和翻滾濃煙。",
      "en": "White-hot fire bursts outward, throwing rocks and sparks before leaving cracks and rolling smoke."
    },
    "schools": [
      "light",
      "fire"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      }
    },
    "sha256": "47e54ab7530e1bef6ba71f5e13c3169a061955f9f773eab91613f1d0373c81f1"
  },
  {
    "id": "interactive-ground-fog",
    "name": {
      "zh": "互動貼地霧",
      "en": "Interactive Ground Fog"
    },
    "category": "smoke",
    "description": {
      "zh": "貼地薄霧隨推力翻捲，物體經過會留下慢慢填回的痕跡。",
      "en": "Low mist rolls with each push. Moving objects leave trails that slowly fill back in."
    },
    "schools": [],
    "type": "scene-object",
    "playback": "continuous",
    "level": "medium",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions",
      "prepare",
      "render",
      "blast",
      "stir",
      "setObstacle",
      "setTerrain"
    ],
    "parameters": {
      "density": {
        "type": "number",
        "min": 0.3,
        "max": 2,
        "default": 1
      },
      "strength": {
        "type": "number",
        "min": 0.3,
        "max": 2,
        "default": 1
      },
      "swirl": {
        "type": "number",
        "min": 0,
        "max": 2,
        "default": 1
      },
      "recovery": {
        "type": "number",
        "min": 0.5,
        "max": 2,
        "default": 1
      }
    },
    "sha256": "8818728a6b36ccf211eb5aa7f5139487676c7f6c4a199d91af64f0ca32983084"
  },
  {
    "id": "rolling-fireburst",
    "name": {
      "zh": "翻焰爆破",
      "en": "Rolling Flame Burst"
    },
    "category": "burst",
    "description": {
      "zh": "大團火焰向外翻滾，逐漸變成濃煙，再從下往上破散。",
      "en": "A large fire cloud rolls outward, cools into smoke, then breaks apart from the bottom up."
    },
    "schools": [
      "fire",
      "light"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "low",
    "methods": [
      "update",
      "reset",
      "rerollDebris",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      }
    },
    "sha256": "1e75685eb5ac3f3a12a6dd27a3bfe609644b5059bd10717165e3090de1e83e70"
  },
  {
    "id": "comic-ink-arcs",
    "name": {
      "zh": "漫畫墨弧",
      "en": "Comic Ink Arcs"
    },
    "category": "burst",
    "description": {
      "zh": "尖頭墨色圓弧向外散開，逐漸變細淡去，可切換八種筆觸。",
      "en": "Pointed ink arcs spread outward, thin and fade, with eight brush styles to choose from."
    },
    "schools": [],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "inkStyle": {
        "type": "integer",
        "min": 0,
        "max": 7,
        "default": 0,
        "labels": [
          "Clean comic arcs",
          "Brush arcs",
          "Dry-brush arcs",
          "Multiple impact arcs",
          "Calligraphy rings",
          "Fine speed arcs",
          "Ink-wash arcs",
          "Broken arcs"
        ]
      },
      "inkArcCount": {
        "type": "integer",
        "min": 0,
        "max": 32,
        "default": 9
      },
      "inkArcWidth": {
        "type": "number",
        "min": 0.25,
        "max": 3,
        "default": 0.25
      },
      "inkArcLength": {
        "type": "number",
        "min": 0.25,
        "max": 2,
        "default": 0.9
      },
      "inkRadius": {
        "type": "number",
        "min": 0.5,
        "max": 2,
        "default": 0.7
      },
      "inkSpeed": {
        "type": "number",
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "inkIrregularity": {
        "type": "number",
        "min": 0,
        "max": 1,
        "default": 0
      },
      "inkDryness": {
        "type": "number",
        "min": 0,
        "max": 1,
        "default": 0.46
      },
      "inkOpacity": {
        "type": "number",
        "min": 0.1,
        "max": 1,
        "default": 0.9
      },
      "inkArcDuration": {
        "type": "number",
        "min": 0.2,
        "max": 1.5,
        "default": 0.75
      },
      "inkFadeStart": {
        "type": "number",
        "min": 0.2,
        "max": 0.8,
        "default": 0.45
      }
    },
    "sha256": "049e853cdee7458eb444fb340d56cf9a80ab29645eb940d11e3166232f67fbc1"
  },
  {
    "id": "ice-lance-study",
    "name": {
      "zh": "冰矛飛射",
      "en": "Ice Lance"
    },
    "category": "projectile",
    "description": {
      "zh": "晶片聚攏鍛成冰矛，爆發射出，命中炸開碎冰與冰霧。",
      "en": "Crystal pieces forge an icy spear, which launches and bursts into shards and rolling frost on impact."
    },
    "schools": [
      "ice"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "setOptions",
      "prewarm",
      "render",
      "dispose"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#d4e8ed",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "bloom": {
        "type": "number",
        "min": 0,
        "max": 3,
        "default": 1.1
      },
      "shiny": {
        "type": "number",
        "min": 0,
        "max": 3,
        "default": 1
      }
    },
    "sha256": "c97602e96f6e64d539f46860a57f7f813cc3950566622b731b8bb9a7bb9fc38a"
  },
  {
    "id": "ice-shield-study",
    "name": {
      "zh": "冰晶護盾",
      "en": "Crystal Ice Shield"
    },
    "category": "shield",
    "description": {
      "zh": "冰板拼成弧面護盾，維持一段時間後碎落。",
      "en": "Ice plates form a curved shield, hold steady, then break apart and fall."
    },
    "schools": [
      "ice"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "setOptions",
      "prewarm",
      "render",
      "dispose"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#d4e8ed",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "bloom": {
        "type": "number",
        "min": 0,
        "max": 3,
        "default": 1.1
      },
      "shiny": {
        "type": "number",
        "min": 0,
        "max": 3,
        "default": 1
      }
    },
    "sha256": "15902e660db9baa4a2f7295a3e4cf16096bdd42ed812918f130e0f0e08e60cfb"
  },
  {
    "id": "ground-freeze-study",
    "name": {
      "zh": "地面冰封",
      "en": "Ground Ice Eruption"
    },
    "category": "area",
    "description": {
      "zh": "冰晶從地底衝出，寒氣持續翻湧，最後炸成碎冰。",
      "en": "Ice crystals erupt from the ground amid rolling cold mist, then explode into shards."
    },
    "schools": [
      "ice"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "setOptions",
      "prewarm",
      "render",
      "dispose"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#d4e8ed",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "bloom": {
        "type": "number",
        "min": 0,
        "max": 3,
        "default": 1.1
      },
      "shiny": {
        "type": "number",
        "min": 0,
        "max": 3,
        "default": 1
      }
    },
    "sha256": "4c2411bfa7e11e1a37573159dcce7ab5f5b5f4ecc50cb9dcbbec4a5d25ce171f"
  },
  {
    "id": "anime-flame-shield",
    "name": {
      "zh": "烈焰繞流",
      "en": "Anime Flame Flow"
    },
    "category": "beam",
    "description": {
      "zh": "火焰撞上圓球或方塊，沿表面翻捲，最後散成濃煙。",
      "en": "Flames hit a sphere or cube, curl along its surface, then fade into thick smoke."
    },
    "schools": [
      "fire"
    ],
    "type": "scene-object",
    "playback": "continuous",
    "level": "medium",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions",
      "setAim",
      "render",
      "setLayerVisible"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#ff761f",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      }
    },
    "sha256": "1e2214db165d006ea4466c90c97d11c80324e7bf50ae520e5e2a21a992a8cfd7"
  },
  {
    "id": "ice-pillar-skill",
    "name": {
      "zh": "冰柱突刺",
      "en": "Ice Pillar Skill"
    },
    "category": "area",
    "description": {
      "zh": "冰柱沿地面向前竄起，冒出寒霧，最後炸成四散的碎冰。",
      "en": "Ice pillars erupt forward through cold mist, then burst into scattering shards."
    },
    "schools": [
      "ice"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "low",
    "methods": [
      "update",
      "stop",
      "hit",
      "reset",
      "dispose",
      "setOptions",
      "shatterNow"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#22b8f0",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1,
        "meaning": "Ice rim light intensity multiplier."
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.65,
        "meaning": "Cold mist opacity; does not change pillar or shard count."
      }
    },
    "sha256": "29ed6e82bcce0f5da95cc974675916b13b9bd51475de49ee9757b7af76465522"
  },
  {
    "id": "arcane-arrow-rain",
    "name": {
      "zh": "奧術箭雨",
      "en": "Arcane Arrow Rain"
    },
    "category": "area",
    "description": {
      "zh": "箭雨落地後，每支箭齊亮白金四芒星，金羽飛散，紫色爆風掃過外圈。",
      "en": "Every fallen arrow flashes as a white-gold four-point star. Golden feathers fly skyward and a violet wave sweeps past the outer row."
    },
    "schools": [
      "arcane"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#9700ff",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.5
      },
      "quantity": {
        "min": 8,
        "max": 128,
        "default": 64,
        "meaning": "Total arcane arrows in the single cast; the center lands first and the outer ring follows. Decorative density never removes arrows."
      },
      "spread": {
        "min": 0.5,
        "max": 2,
        "default": 1,
        "meaning": "Horizontal spread of landing points (0.5-2, default 1). Does not change arrow size, fall height or timing."
      }
    },
    "sha256": "dd73691ccd6b202095be39436c35b96558c82af35f7237255fe08b6e5730de84"
  },
  {
    "id": "celestial-arrow-rain",
    "name": {
      "zh": "星穹箭雨",
      "en": "Celestial Arrow Rain"
    },
    "category": "area",
    "description": {
      "zh": "藍金法陣召來斜落的箭雨，最後一支巨箭擊地，激起光柱與裂紋。",
      "en": "Blue and gold seals summon a rain of arrows. A giant arrow strikes last, raising a pillar of light and cracking the ground."
    },
    "schools": [
      "light",
      "arcane"
    ],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "low",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "quantity": {
        "min": 10,
        "max": 180,
        "default": 110,
        "type": "integer",
        "meaning": "Number of regular arrows. The final giant arrow is always included separately."
      },
      "spread": {
        "min": 0.5,
        "max": 1.5,
        "default": 1,
        "meaning": "Scale of the 5.2-unit landing radius, sigils and ground waves."
      }
    },
    "sha256": "6a455fe32828e6b91a478af6822ec13be824b2db5368f280448504bff1876278"
  },
  {
    "id": "hellfire-pillar",
    "name": {
      "zh": "獄炎火柱",
      "en": "Hellfire Pillar"
    },
    "category": "area",
    "description": {
      "zh": "地面法陣炸出大片熔岩，火柱接著向前奔燒，留下發亮的裂痕。",
      "en": "Lava erupts from the magic circle, then a pillar of fire sweeps forward and leaves glowing cracks."
    },
    "schools": [
      "fire"
    ],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "theme": {
        "type": "enum",
        "enum": [
          "hellfire",
          "abyssal",
          "violet",
          "venom"
        ],
        "default": "hellfire"
      }
    },
    "sha256": "16070530bfd910764b046c44a71d62b5f19df8a0b88951cbf53366886e2e7f1f"
  },
  {
    "id": "energy-sword-wave",
    "name": {
      "zh": "扇形劍氣",
      "en": "Energy Sword Wave"
    },
    "category": "area",
    "description": {
      "zh": "月牙劍氣呈扇形飛出，沿途劃開地面、濺起火花與碎石，適合範圍斬擊。",
      "en": "Crescent sword waves fan out, carving the ground and throwing sparks and stones. Use them for sweeping area attacks."
    },
    "schools": [
      "arcane"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions"
    ],
    "parameters": {
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1,
        "meaning": "Brightness multiplier."
      },
      "quantity": {
        "type": "integer",
        "min": 1,
        "max": 5,
        "default": 5
      },
      "spread": {
        "min": 0.25,
        "max": 2,
        "default": 1,
        "meaning": "Multiplier of a 60-degree fan; one wave travels straight ahead."
      },
      "theme": {
        "type": "enum",
        "enum": [
          "azure",
          "crimson",
          "void",
          "solar"
        ],
        "default": "azure"
      }
    },
    "sha256": "7ee6ca50a2666900ff8f35162e32dea858e0f8669c1f89fdbb536a5ee01ad552"
  },
  {
    "id": "meteor-strike",
    "name": {
      "zh": "流星墜擊",
      "en": "Meteor Strike"
    },
    "category": "area",
    "description": {
      "zh": "燃燒的流星落地炸開，濺起碎石與火花，留下濃煙和發亮的裂痕。",
      "en": "A blazing meteor crashes down, scattering rocks and sparks and leaving thick smoke and glowing cracks."
    },
    "schools": [
      "fire"
    ],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions",
      "seek",
      "prewarm"
    ],
    "parameters": {
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      }
    },
    "sha256": "0e482fa7903d951c568a55dfd310e16d4f20de1cbad03007f41592076e51645a"
  },
  {
    "id": "dark-pillar-burst",
    "name": {
      "zh": "黑暗光柱爆發",
      "en": "Dark Pillar Burst"
    },
    "category": "area",
    "description": {
      "zh": "白線聚起黑色光柱，紫藍雷光撕開天空，地面三度震出碎石，適合範圍魔法。",
      "en": "White threads gather into a dark pillar. Violet lightning tears across the sky as three shockwaves send rocks flying. Use it for area spells."
    },
    "schools": [
      "dark"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions",
      "seek"
    ],
    "parameters": {
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1,
        "meaning": "Legacy overall scale"
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "circleDiameter": {
        "min": 0.25,
        "max": 2,
        "default": 2,
        "meaning": "Ground magic circle diameter only"
      },
      "pillarHeight": {
        "min": 0.25,
        "max": 2,
        "default": 1,
        "meaning": "Column height"
      },
      "pillarWidth": {
        "min": 0.25,
        "max": 4,
        "default": 2,
        "meaning": "Column diameter"
      }
    },
    "sha256": "ba582d6d73907d57ef19a1dcc47367cd237894797dbf3b724e8ddc8d91615aaa"
  },
  {
    "id": "flame-magic-bolt",
    "name": {
      "zh": "火焰魔法彈",
      "en": "Flame Magic Bolt"
    },
    "category": "projectile",
    "description": {
      "zh": "紫紅火球拖著火焰向前飛，命中時炸出星光、火花和煙霧。",
      "en": "A violet-red fireball leaves a flaming trail and bursts into starlight, sparks, and smoke on impact."
    },
    "schools": [
      "fire"
    ],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "low",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions",
      "seek",
      "setCameraPosition",
      "setLayerVisible"
    ],
    "parameters": {
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      }
    },
    "sha256": "4bd82d94c43745e06895501ad53d233e78f7c628e32f136578a56b2df38b2791"
  },
  {
    "id": "lightning-fire-tornado",
    "name": {
      "zh": "雷焰龍捲",
      "en": "Lightning Fire Tornado"
    },
    "category": "area",
    "description": {
      "zh": "紅焰捲成龍捲風，藍色閃電沿外圈跳動，適合大範圍魔法。",
      "en": "A fiery tornado crackles with blue lightning around the edges, ideal for wide-area magic."
    },
    "schools": [
      "fire",
      "storm"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions",
      "seek"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#d91644",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1,
        "meaning": "Brightness multiplier."
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 1,
        "meaning": "Changes decorative embers, debris and intermittent perimeter electricity; the funnel stays intact."
      }
    },
    "sha256": "c00fb5b80913d72f722cdd4fab1f1550e36e0cd90fb3f95c5c423f6682462736"
  },
  {
    "id": "thousand-slashes",
    "name": {
      "zh": "一瞬千斬",
      "en": "Thousand Slashes"
    },
    "category": "area",
    "description": {
      "zh": "紅橙刀光接連劃過，交錯成一場斬擊風暴，在地面留下發亮的裂痕。",
      "en": "Red-orange cuts cross into a storm of blades, leaving glowing cracks in the ground."
    },
    "schools": [
      "arcane"
    ],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions",
      "seek",
      "setCameraPosition"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#ff5514",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 4,
        "default": 2,
        "meaning": "Blade thickness multiplier."
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 1,
        "meaning": "Count of secondary slashes, ink strokes and ground marks."
      },
      "duration": {
        "type": "number",
        "min": 1,
        "max": 8,
        "default": 2.5,
        "unit": "seconds",
        "meaning": "Total one-shot duration at speed 1; slash cadence and the closing fade keep their own timing."
      }
    },
    "sha256": "3f8c7dfccb0c66bbbee0a296a4e5a587a4113ed819e5c6bcee84ba5eb34d089c"
  },
  {
    "id": "dark-lightning",
    "name": {
      "zh": "暗雷風暴",
      "en": "Dark Lightning"
    },
    "category": "area",
    "description": {
      "zh": "黑雲聚起紅色閃電，劈地炸出光圈與碎石，適合範圍魔法。",
      "en": "Dark clouds gather red lightning that strikes the ground, throwing out a ring of light and flying rocks."
    },
    "schools": [
      "dark",
      "storm"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions",
      "seek",
      "prewarm"
    ],
    "parameters": {
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      }
    },
    "sha256": "b0f35c076f8ccf11efa006871c3a92fe3983535e678a712e27af0aca6adb3507"
  },
  {
    "id": "energy-blade-flying-slash",
    "name": {
      "zh": "蒼刃連爆",
      "en": "Azure Blade Barrage"
    },
    "category": "area",
    "description": {
      "zh": "藍色月牙劍氣接連飛出，擊中時爆出更多劍光，火花與碎石四散。",
      "en": "Blue crescent blades fly in quick succession. Each hit bursts into smaller slashes, sparks, and flying stone."
    },
    "schools": [
      "arcane"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions",
      "seek"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#0095ff",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1,
        "meaning": "Glow intensity multiplier."
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 1,
        "meaning": "Changes secondary debris and sparks; the primary crescents and their hit count stay intact."
      },
      "quantity": {
        "min": 1,
        "max": 16,
        "default": 8
      }
    },
    "sha256": "856bdba61c0a58c0c242868f634f168b187b656bb48f777b9dbbf1f225aed050"
  },
  {
    "id": "hyperdimensional-meteor-arrow",
    "name": {
      "zh": "超時空流星箭",
      "en": "Hyperdimensional Meteor Arrow"
    },
    "category": "area",
    "description": {
      "zh": "紫藍傳送門射出成串流星箭，落地炸出白光、碎石與發亮裂痕。",
      "en": "Blue and purple portals fire volleys of meteor arrows that burst on impact, scattering rocks and leaving glowing cracks."
    },
    "schools": [
      "arcane"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions",
      "seek"
    ],
    "parameters": {
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "quantity": {
        "type": "integer",
        "min": 12,
        "max": 60,
        "default": 60,
        "meaning": "Number of arrows and corresponding impacts, spread across the original cast."
      },
      "arrowSize": {
        "type": "number",
        "min": 0.5,
        "max": 1.75,
        "default": 1,
        "meaning": "Scale of the arrow and its trail; does not move the landing point."
      },
      "blastSize": {
        "type": "number",
        "min": 0.5,
        "max": 1.5,
        "default": 1,
        "meaning": "Size and spread of the effects around each landing point."
      },
      "blastGlow": {
        "type": "number",
        "min": 0,
        "max": 2,
        "default": 1,
        "meaning": "Brightness of the outer impact glow and shock rings; the central flash remains."
      }
    },
    "sha256": "e6470dfc71149acb9b678e115af6378cba924f2b07fcbcb8796e833ca41269b9"
  },
  {
    "id": "doomsday-meteor",
    "name": {
      "zh": "極大末日隕石墜落",
      "en": "Colossal Doomsday Meteor Impact"
    },
    "category": "area",
    "description": {
      "zh": "巨型隕石撞破雲層，砸裂地面後炸出火柱，碎石和煙塵向外翻湧。",
      "en": "A giant meteor tears through the clouds and cracks the ground before erupting into a pillar of fire, sending rocks and smoke rolling outward."
    },
    "schools": [
      "fire"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions",
      "seek"
    ],
    "parameters": {
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      }
    },
    "sha256": "776b7763ca6053ff2a7c1054051a781d9f6e5a48c4784731e206711ec6f051ff"
  },
  {
    "id": "fire-god-sword",
    "name": {
      "zh": "火神劍墜落",
      "en": "Fire God Sword Descent"
    },
    "category": "area",
    "description": {
      "zh": "燃燒的巨劍從烏雲墜落，劈開地面，炸出火柱、熔岩裂縫與碎石。",
      "en": "A burning sword falls from storm clouds, splits the ground, and erupts into a fire column amid glowing cracks and flying rocks."
    },
    "schools": [
      "fire"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions",
      "seek",
      "render"
    ],
    "parameters": {
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "coreColor": {
        "type": "color",
        "default": "#fff5c4"
      },
      "flameColor": {
        "type": "color",
        "default": "#ff7a14"
      },
      "deepColor": {
        "type": "color",
        "default": "#9c1224"
      },
      "cloudColor": {
        "type": "color",
        "default": "#1c141d"
      },
      "glowIntensity": {
        "type": "number",
        "min": 0,
        "max": 3,
        "default": 1
      },
      "turbulence": {
        "type": "number",
        "min": 0,
        "max": 3,
        "default": 1
      },
      "blastScale": {
        "type": "number",
        "min": 0.5,
        "max": 2,
        "default": 1
      }
    },
    "sha256": "09dcf88d0bbecbca589bfc581e85d378397851b9839264e25d160671553f5788"
  },
  {
    "id": "dark-gravity-sphere",
    "name": {
      "zh": "暗黑重力球",
      "en": "Dark Gravity Sphere"
    },
    "category": "area",
    "description": {
      "zh": "紫黑巨球吸起碎石與電光，落地炸開光環與發亮裂痕。",
      "en": "A giant violet-black orb pulls in rocks and lightning, then slams down and bursts into rings of light and glowing cracks."
    },
    "schools": [
      "dark"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions",
      "seek",
      "setCamera",
      "render"
    ],
    "parameters": {
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      }
    },
    "sha256": "d47d56cd93e2a92e6987a17bd77eb4cc09f86baad3530295f4b6b4291affe167"
  },
  {
    "id": "dark-annihilation-beam",
    "name": {
      "zh": "黑暗死滅光",
      "en": "Dark Annihilation Beam"
    },
    "category": "beam",
    "description": {
      "zh": "黑洞球先聚集紅紫暗能，再射出粗大黑紅光束轟擊地面，震出大量飛石並留下焦黑光痕。",
      "en": "A black-hole orb gathers red-violet dark energy, then fires a massive black-and-crimson beam that blasts flying rocks and leaves a glowing scorch trail."
    },
    "schools": [
      "dark"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "stop",
      "dispose",
      "setOptions",
      "seek",
      "setEndpoints",
      "setEmitter",
      "setTarget",
      "setAim",
      "hit",
      "prewarm",
      "render"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#ff0868",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "type": "number",
        "min": 0.35,
        "max": 1,
        "default": 1,
        "meaning": "Instanced sparks, ink clots, shards and debris density (0.35-1.0); keeps main beam and orb intact."
      },
      "outerAuraColor": {
        "type": "color",
        "default": "#6d1cff",
        "format": "#RRGGBB",
        "meaning": "Outer cosmic backlight and aura tint."
      },
      "beamRadius": {
        "type": "number",
        "min": 0.4,
        "max": 2.2,
        "default": 1,
        "meaning": "Beam column cross-section thickness only; emitter orb, range and ground impact stay unchanged."
      },
      "orbScale": {
        "type": "number",
        "min": 0.4,
        "max": 2,
        "default": 1,
        "meaning": "Emitter black-hole sphere, accretion vortex, sigil rings and orbiting crystals scale only."
      },
      "impactScale": {
        "type": "number",
        "min": 0.4,
        "max": 2,
        "default": 1,
        "meaning": "Ground impact explosion, shockwaves, volcanic plumes, smoke and scorch trench width scale only."
      },
      "rockScale": {
        "type": "number",
        "min": 0.3,
        "max": 2.5,
        "default": 1,
        "meaning": "Erupting ground boulders and flying rubble size multiplier."
      },
      "inkTurbulence": {
        "type": "number",
        "min": 0.2,
        "max": 2,
        "default": 1,
        "meaning": "Void-ink sheath serration and coronal flame turbulence multiplier."
      },
      "glowIntensity": {
        "type": "number",
        "min": 0,
        "max": 2.2,
        "default": 1,
        "meaning": "Selective glow bloom strength; 0 disables bloom."
      },
      "beamDuration": {
        "type": "number",
        "min": 1,
        "max": 12,
        "default": 4,
        "meaning": "Sustained laser firing duration in seconds (1.0-12.0, default 4.0); charge (2.0s) and collapse (1.0s) keep their own timing."
      }
    },
    "sha256": "f491ced794c6ffad97416080d41d62e6207297014042f1e3214a6457d4f09a1f"
  },
  {
    "id": "colorful-big-explosion",
    "name": {
      "zh": "七彩流星",
      "en": "Rainbow Meteor"
    },
    "category": "area",
    "description": {
      "zh": "彩虹流星高速俯衝撞地，炸出七彩火雲、閃電、衝擊環與發光地裂，碎片四散飛舞。",
      "en": "A rainbow meteor dives into the ground, bursting into prismatic fire clouds, lightning, shock rings, and glowing cracks with flying shards."
    },
    "schools": [
      "fire",
      "arcane"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions",
      "seek"
    ],
    "parameters": {
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      }
    },
    "sha256": "c359c9f95144e31660c0e37f605aa92f2f83a0a1ebdce2598d8ae48f19ee4303"
  },
  {
    "id": "fireworks-bloom",
    "name": {
      "zh": "煙花綻放",
      "en": "Fireworks Bloom"
    },
    "category": "burst",
    "description": {
      "zh": "多枚煙花從地面接連升空綻放，炸出五彩菊花光束、閃亮星塵與垂落金雨。",
      "en": "Fireworks launch from the ground and burst into colorful chrysanthemum rays, sparkling stardust, and drooping golden rain."
    },
    "schools": [
      "fire",
      "light"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "stop",
      "dispose",
      "setOptions",
      "seek",
      "prewarm",
      "render"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#00e5ff",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "type": "number",
        "min": 0.35,
        "max": 1,
        "default": 1,
        "meaning": "Decorative glitter stardust and cloud density multiplier."
      },
      "colorB": {
        "type": "color",
        "default": "#ff0055",
        "format": "#RRGGBB",
        "meaning": "Secondary rose-crimson firework burst tint."
      },
      "colorC": {
        "type": "color",
        "default": "#ffcc00",
        "format": "#RRGGBB",
        "meaning": "Tertiary golden-amber willow and sunburst tint."
      },
      "colorD": {
        "type": "color",
        "default": "#0066ff",
        "format": "#RRGGBB",
        "meaning": "Quaternary cobalt-sapphire firework burst tint."
      },
      "fireworkCount": {
        "type": "number",
        "min": 4,
        "max": 36,
        "default": 36,
        "meaning": "Total number of firework shells launched across the 5-second show (4–36)."
      },
      "burstSize": {
        "type": "number",
        "min": 0.6,
        "max": 1.8,
        "default": 1,
        "meaning": "Firework burst radius multiplier."
      },
      "glowIntensity": {
        "type": "number",
        "min": 0,
        "max": 2.2,
        "default": 1,
        "meaning": "Selective outer glow intensity; 0 turns bloom off."
      },
      "gravityDroop": {
        "type": "number",
        "min": 0.4,
        "max": 1.8,
        "default": 1,
        "meaning": "Gravity droop intensity for chrysanthemum trails and weeping willow cascades."
      },
      "launchSpread": {
        "type": "number",
        "min": 0.5,
        "max": 1.8,
        "default": 1,
        "meaning": "Horizontal spread of mortar launch tubes and aerial burst positions."
      },
      "hueShift": {
        "type": "number",
        "min": -180,
        "max": 180,
        "default": 0,
        "meaning": "Global hue rotation in degrees across all firework palettes."
      }
    },
    "sha256": "7892e2a06ce07e155bb21738e2cd7b6fff5da95b97e2bbbe72c9140eeb77d0d1"
  },
  {
    "id": "thunderstorm",
    "name": {
      "zh": "雷鳴暴風雨",
      "en": "Thunderstorm"
    },
    "category": "area",
    "description": {
      "zh": "烏雲聚攏，粗雷穿過暴雨落下，激起藍紫電光、衝擊波和碎石。",
      "en": "Storm clouds gather and lightning tears through heavy rain, sending blue and purple flashes, shockwaves, and rocks outward."
    },
    "schools": [
      "storm",
      "water"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions",
      "seek",
      "render"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#28b8ff",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "secondaryColor": {
        "type": "color",
        "default": "#a855f7",
        "format": "#RRGGBB",
        "meaning": "Secondary electric gradient, branch tint and storm canopy glow color."
      },
      "cloudColor": {
        "type": "color",
        "default": "#324260",
        "format": "#RRGGBB",
        "meaning": "Base cumulonimbus storm cloud tint."
      },
      "sparkColor": {
        "type": "color",
        "default": "#ff8528",
        "format": "#RRGGBB",
        "meaning": "Impact spark and glowing ember tint."
      },
      "strikeDensity": {
        "type": "number",
        "min": 0.25,
        "max": 1.22,
        "default": 1,
        "meaning": "Lightning strike density multiplier (0.25-1.22, default 1.0)."
      },
      "boltThickness": {
        "type": "number",
        "min": 0.25,
        "max": 2,
        "default": 1,
        "meaning": "Lightning bolt thickness multiplier (0.25-2.0, default 1.0)."
      },
      "rainIntensity": {
        "type": "number",
        "min": 0,
        "max": 2,
        "default": 1,
        "meaning": "Rain intensity multiplier (0-2.0, default 1.0); 0 disables rain."
      },
      "cloudHeight": {
        "type": "number",
        "min": 1,
        "max": 3,
        "default": 2,
        "meaning": "Storm cloud height multiplier (1.0-3.0, default 2.0)."
      },
      "swirlSpeed": {
        "type": "number",
        "min": 0.25,
        "max": 2,
        "default": 1,
        "meaning": "Storm cloud swirl speed multiplier (0.25-2.0, default 1.0)."
      },
      "erosionSharpness": {
        "type": "number",
        "min": 0.25,
        "max": 2,
        "default": 1,
        "meaning": "Cloud and plasma edge erosion sharpness (0.25-2.0, default 1.0)."
      },
      "bloomIntensity": {
        "type": "number",
        "min": 0,
        "max": 2,
        "default": 0,
        "meaning": "Optical bloom intensity (0-2.0, default 0); 0 disables bloom."
      },
      "quality": {
        "enum": [
          "high",
          "mobile"
        ],
        "default": "high"
      }
    },
    "sha256": "0099b9a010dcad3df22d016610656a653d5c86893fbfe9bca9f6096ed2261940"
  },
  {
    "id": "five-thunder-lances",
    "name": {
      "zh": "究極雷槍連鎖陣",
      "en": "Ultimate Thunder Lance Array"
    },
    "category": "area",
    "description": {
      "zh": "五支金色雷槍接連擊中地面，點亮地上的圓陣，再炸出五道沖天雷柱。",
      "en": "Five golden lances strike the ground in sequence, lighting a ring before five pillars of lightning erupt."
    },
    "schools": [
      "storm"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions",
      "seek",
      "render"
    ],
    "parameters": {
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "coreColor": {
        "type": "color",
        "default": "#fff8e2",
        "format": "#RRGGBB",
        "meaning": "Incandescent spear core, pillar core and blast highlight tint."
      },
      "midColor": {
        "type": "color",
        "default": "#ffb829",
        "format": "#RRGGBB",
        "meaning": "Primary thunder lance, magic circle, pillar body, spark and light tint."
      },
      "outerColor": {
        "type": "color",
        "default": "#c44205",
        "format": "#RRGGBB",
        "meaning": "Outer plasma halo, pillar edge and glowing basalt fracture tint."
      },
      "energyIntensity": {
        "type": "number",
        "min": 0.4,
        "max": 1.8,
        "default": 1,
        "meaning": "Overall burst energy intensity multiplier (0.4-1.8, default 1.0)."
      },
      "jitterScale": {
        "type": "number",
        "min": 0,
        "max": 4,
        "default": 2,
        "meaning": "Arc jaggedness and pillar plasma turbulence multiplier (0-4.0, default 2.0)."
      },
      "pillarHeight": {
        "type": "number",
        "min": 0.4,
        "max": 2,
        "default": 1,
        "meaning": "Independent five-pillar height multiplier (0.4-2.0, default 1.0)."
      },
      "pillarRadius": {
        "type": "number",
        "min": 0.4,
        "max": 2,
        "default": 1,
        "meaning": "Independent five-pillar thickness multiplier (0.4-2.0, default 1.0)."
      },
      "formationSpread": {
        "type": "number",
        "min": 0.5,
        "max": 1.8,
        "default": 1,
        "meaning": "Ground circle diameter and flanking lance landing spread multiplier (0.5-1.8, default 1.0)."
      },
      "spearScale": {
        "type": "number",
        "min": 0.5,
        "max": 2,
        "default": 1,
        "meaning": "Independent thunder lance size multiplier (0.5-2.0, default 1.0)."
      },
      "density": {
        "type": "number",
        "min": 0.25,
        "max": 1,
        "default": 1,
        "meaning": "Particle, cloud, debris and wisp density multiplier (0.25-1.0, default 1.0)."
      },
      "burstDuration": {
        "type": "number",
        "min": 1,
        "max": 6,
        "default": 2.45,
        "meaning": "Sustained five-pillar eruption duration in seconds (1.0-6.0, default 2.45)."
      },
      "quality": {
        "enum": [
          "high",
          "medium",
          "low"
        ],
        "default": "high"
      }
    },
    "sha256": "959a7192d90a2c15904378828754c125edc50ec9fed9e0dc884e59cac8dcc7de"
  },
  {
    "id": "rainbow-black-hole",
    "name": {
      "zh": "七彩黑洞",
      "en": "Rainbow Black Hole"
    },
    "category": "area",
    "description": {
      "zh": "黑洞撕開空間射出雙極彩虹光柱，捲入七彩光帶與晶體碎片，最後炸成星塵消散。",
      "en": "A black hole tears open space with twin rainbow jets, pulls in ribbons and crystal shards, and bursts into stardust."
    },
    "schools": [
      "astral"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions",
      "seek",
      "render"
    ],
    "parameters": {
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "coreScale": {
        "type": "number",
        "min": 0.5,
        "max": 1.8,
        "default": 1,
        "meaning": "Event horizon core and inner photon halo scale multiplier (0.5-1.8, default 1.0)."
      },
      "tiltDeg": {
        "type": "number",
        "min": -90,
        "max": 90,
        "default": 32,
        "meaning": "Accretion disk and polar jet tilt angle in degrees (-90 to 90, default 32)."
      },
      "jetIntensity": {
        "type": "number",
        "min": 0,
        "max": 2,
        "default": 1,
        "meaning": "Relativistic north/south polar jet, helix, and Mach ring intensity multiplier (0-2.0, default 1.0); 0 hides polar jets."
      },
      "ribbonIntensity": {
        "type": "number",
        "min": 0,
        "max": 2,
        "default": 1.1,
        "meaning": "3D sculpted accretion disk and inward tidal ribbon density/luminance multiplier (0-2.0, default 1.1)."
      },
      "flareIntensity": {
        "type": "number",
        "min": 0,
        "max": 2,
        "default": 1.2,
        "meaning": "Photon ring halo, diamond star flare, prism fan, and white-hot burst intensity multiplier (0-2.0, default 1.2)."
      },
      "finaleIntensity": {
        "type": "number",
        "min": 0,
        "max": 2,
        "default": 1,
        "meaning": "Act 4 reverse-supernova shockwave, flash, blast lance, and stardust intensity multiplier (0-2.0, default 1.0); 0 gives a quiet collapse."
      },
      "warpStrength": {
        "type": "number",
        "min": 0,
        "max": 2,
        "default": 0.95,
        "meaning": "Localized gravitational lensing radial bend strength (0-2.0, default 0.95); 0 disables the lensing post-pass."
      },
      "warpRadius": {
        "type": "number",
        "min": 1.35,
        "max": 3.5,
        "default": 2.25,
        "meaning": "Outer gravitational lensing radius as a multiple of the horizon radius (1.35-3.5, default 2.25)."
      },
      "chromaticStrength": {
        "type": "number",
        "min": 0,
        "max": 1.5,
        "default": 0.45,
        "meaning": "Localized prismatic RGB chromatic dispersion strength inside the gravity well and shockwaves (0-1.5, default 0.45)."
      },
      "gold": {
        "type": "color",
        "default": "#ffca28",
        "format": "#RRGGBB",
        "meaning": "Spectrum palette color slot (gold) used for inner photon ring and molten highlights."
      },
      "orange": {
        "type": "color",
        "default": "#ff5500",
        "format": "#RRGGBB",
        "meaning": "Spectrum palette color slot (orange) used for hot inner accretion bands."
      },
      "magenta": {
        "type": "color",
        "default": "#ff0099",
        "format": "#RRGGBB",
        "meaning": "Spectrum palette color slot (magenta) used for mid accretion swirl, jets, and shockwaves."
      },
      "violet": {
        "type": "color",
        "default": "#5c12ff",
        "format": "#RRGGBB",
        "meaning": "Spectrum palette color slot (violet) used for outer gravity shadow and deep plasma accents."
      },
      "cyan": {
        "type": "color",
        "default": "#00e5ff",
        "format": "#RRGGBB",
        "meaning": "Spectrum palette color slot (cyan) used for outer accretion wings, ribbons, and relativistic jets."
      },
      "lime": {
        "type": "color",
        "default": "#a2ff00",
        "format": "#RRGGBB",
        "meaning": "Spectrum palette color slot (lime) used for outer prismatic dispersion tips and sparks."
      },
      "quality": {
        "enum": [
          "high",
          "medium",
          "low"
        ],
        "default": "high"
      }
    },
    "sha256": "6d831c3395280a27fed2958f50725f29665490e49063d0d811ada85c65a0ba11"
  },
  {
    "id": "watercolor-rose",
    "name": {
      "zh": "水彩玫瑰",
      "en": "Watercolor Rose"
    },
    "category": "area",
    "description": {
      "zh": "紅玫瑰從水彩火焰中綻放，粉金色微光在花間緩緩飄浮，適合施展治癒魔法。",
      "en": "Red roses bloom out of watercolor flames. Pink and gold lights drift slowly among the petals, a gentle touch for healing spells."
    },
    "schools": [
      "nature"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "low",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions",
      "seek"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#ed173c",
        "format": "#RRGGBB",
        "meaning": "Rose petals and drifting pigment."
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1,
        "meaning": "Pigment contrast and edge highlights."
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 0.8,
        "meaning": "Density of slowly drifting pollen, star glints and glowing dust. Petal count stays fixed."
      }
    },
    "sha256": "4105966c8e35cd80b3ea7137af1b86a1f74114548deb02fe6e41db2f3f705ce9"
  },
  {
    "id": "stellar-explosion",
    "name": {
      "zh": "星辰爆裂魔法",
      "en": "Stellar Explosion Magic"
    },
    "category": "burst",
    "description": {
      "zh": "七彩星光湧向一點，五層法陣降下光柱。大爆炸後，強風持續捲起塵土，餘燼隨煙飄散。",
      "en": "Colorful stars gather as a beam drops through five magic circles. A huge blast kicks up a sustained wind that carries dust and embers outward."
    },
    "schools": [
      "fire",
      "arcane",
      "astral"
    ],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions",
      "seek",
      "prewarm"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#ff3719",
        "format": "#RRGGBB",
        "meaning": "Seal and explosion color."
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1,
        "meaning": "Brightness of stars and embers."
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 1
      },
      "spread": {
        "min": 0.6,
        "max": 1.4,
        "default": 1,
        "meaning": "Horizontal blast reach."
      },
      "secondaryColor": {
        "type": "color",
        "default": "#28dfff",
        "format": "#RRGGBB",
        "meaning": "Inward currents and cool starlight."
      }
    },
    "sha256": "a98ca85d20b6c0fee73fa21aded87c4538c3f2719b1fc72465a9b16b42710d00"
  },
  {
    "id": "impact-frame-2",
    "name": {
      "zh": "衝擊幀 2",
      "en": "Impact Frame 2"
    },
    "category": "screen",
    "description": {
      "zh": "爆炸前，場景中的物件瞬間變成黑白剪影，星芒與墨線從命中點迸開。",
      "en": "Just before impact, the scene flashes into black and white. Stars and ink streaks burst from the hit point."
    },
    "schools": [],
    "type": "scene-object",
    "playback": "one-shot",
    "level": "high",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions",
      "seek",
      "seekVisual",
      "setCenter",
      "setTarget",
      "prewarm",
      "render"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#ffffff",
        "format": "#RRGGBB"
      },
      "size": {
        "min": 0.5,
        "max": 1.6,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "detail": {
        "min": 0.25,
        "max": 2,
        "default": 1,
        "meaning": "Ink stroke strength."
      },
      "density": {
        "min": 0.125,
        "max": 1,
        "default": 1,
        "meaning": "Density of ink flecks and fine speed streaks."
      },
      "secondaryColor": {
        "type": "color",
        "default": "#000000",
        "format": "#RRGGBB",
        "meaning": "Dark ink tint."
      },
      "strength": {
        "type": "number",
        "min": 0,
        "max": 1,
        "default": 1,
        "meaning": "Mix original color and live black-and-white processing."
      },
      "dragLength": {
        "type": "number",
        "min": 0,
        "max": 2,
        "default": 1,
        "meaning": "Stretch ink strokes from visible object boundaries."
      },
      "backgroundInk": {
        "type": "number",
        "min": 0,
        "max": 1,
        "default": 0.68,
        "meaning": "Weight of environment contours and dry brush marks."
      },
      "sceneContrast": {
        "type": "number",
        "min": 0.25,
        "max": 2,
        "default": 1,
        "meaning": "Scene exposure before ink shading."
      },
      "starPower": {
        "type": "number",
        "min": 0,
        "max": 1,
        "default": 1,
        "meaning": "Star and radial ink strength, independent of the scene."
      }
    },
    "sha256": "d015ddaa6998cf1a7065bdc7f23528eb5e01f1945bc611e8cf8114b935845b4f"
  },
  {
    "id": "rainbow-flame",
    "name": {
      "zh": "七彩火焰",
      "en": "Rainbow Flame"
    },
    "category": "area",
    "description": {
      "zh": "魔法陣在腳下展開，噴出七彩烈焰與四芒星，中段爆發更強火浪，最後沿發亮彩邊慢慢消散。",
      "en": "A magic circle opens underfoot as rainbow flames and four-point stars surge upward, flaring brighter mid-show before fading along glowing edges."
    },
    "schools": [
      "fire",
      "arcane"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions",
      "seek",
      "prewarm",
      "render"
    ],
    "parameters": {
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "type": "number",
        "min": 0.25,
        "max": 1,
        "default": 1,
        "meaning": "Decorative stardust, ember, and erupting particle density multiplier (0.25-1.0, default 1.0)."
      },
      "duration": {
        "type": "number",
        "min": 3,
        "max": 20,
        "default": 8,
        "meaning": "Total duration in seconds (3.0-20.0, default 8.0); opening ignition and closing 7-color outline dissolve keep their crisp timing."
      },
      "glowIntensity": {
        "type": "number",
        "min": 0,
        "max": 2.2,
        "default": 1,
        "meaning": "Calibrated Level-2 selective linear glow strength (0-2.2, default 1.0); 0 disables offscreen glow passes."
      },
      "intensity": {
        "type": "number",
        "min": 0.45,
        "max": 1.85,
        "default": 1.05,
        "meaning": "Overall flame, magic circle, and core luminance multiplier (0.45-1.85, default 1.05)."
      },
      "turbulence": {
        "type": "number",
        "min": 0.2,
        "max": 2,
        "default": 1.08,
        "meaning": "Flame domain-warped curl turbulence and billowing displacement multiplier (0.2-2.0, default 1.08)."
      },
      "wingSpread": {
        "type": "number",
        "min": 0.6,
        "max": 1.45,
        "default": 1,
        "meaning": "Lateral spread multiplier of the outer billowing phoenix flame wings (0.6-1.45, default 1.0)."
      },
      "starIntensity": {
        "type": "number",
        "min": 0,
        "max": 2,
        "default": 1.15,
        "meaning": "Central anamorphic 4-point star and erupting 4-point cross star intensity multiplier (0-2.0, default 1.15)."
      },
      "saturation": {
        "type": "number",
        "min": 0.5,
        "max": 1.5,
        "default": 1.16,
        "meaning": "Rainbow pigment chroma saturation multiplier (0.5-1.5, default 1.16)."
      },
      "colorCore": {
        "type": "color",
        "default": "#fff2b2",
        "format": "#RRGGBB",
        "meaning": "Incandescent inner heart and 4-point star core highlight color."
      },
      "colorWarm": {
        "type": "color",
        "default": "#ff5c00",
        "format": "#RRGGBB",
        "meaning": "Primary warm molten flame ridge color."
      },
      "colorMagenta": {
        "type": "color",
        "default": "#ff087f",
        "format": "#RRGGBB",
        "meaning": "Mid-tier vibrant magenta flame wing and arcane crest color."
      },
      "colorEmerald": {
        "type": "color",
        "default": "#0ae69e",
        "format": "#RRGGBB",
        "meaning": "Emerald-cyan marbled flame ribbon and rune ring color."
      },
      "colorCobalt": {
        "type": "color",
        "default": "#1645ff",
        "format": "#RRGGBB",
        "meaning": "Upper sapphire flame crown and astral aura color."
      },
      "colorVoid": {
        "type": "color",
        "default": "#2b0659",
        "format": "#RRGGBB",
        "meaning": "Deep amethyst ink-fold and arcane hearth chalice shadow color."
      },
      "quality": {
        "enum": [
          "high",
          "medium",
          "low"
        ],
        "default": "high"
      }
    },
    "sha256": "425a6f3a7e587a30321188eb4cc709b6330af217197cdfa989089ed8040faaf3"
  },
  {
    "id": "precision-sword-rain",
    "name": {
      "zh": "精準劍雨",
      "en": "Precision Sword Rain"
    },
    "category": "area",
    "description": {
      "zh": "四十道高空法陣緩緩伸出光劍瞄準中央，接著接連俯衝插滿地面炸出衝擊波，最後從劍頭化作金光碎片消散。",
      "en": "Forty sky magic circles extend light swords aimed at the center, plunge them into the ground with shockwaves, then dissolve blade-first into golden shards."
    },
    "schools": [
      "arcane",
      "light"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions",
      "seek",
      "prewarm",
      "render"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "default": "#5ce1ff",
        "format": "#RRGGBB",
        "meaning": "Primary color for blades, plunge beams, inner magic circles, shockwaves, and Act 3 closing dissolve shards & fire (default #5ce1ff with #ffca3a preserves the authored cyan-gold palette)."
      },
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "type": "number",
        "min": 0.25,
        "max": 1,
        "default": 1,
        "meaning": "Decorative spark needle, golden shard, dust, and star density multiplier (0.25-1.00, default 1.00); all 40 swords stay intact."
      },
      "swordScale": {
        "type": "number",
        "min": 0.45,
        "max": 1.65,
        "default": 1.15,
        "meaning": "Individual sculpted light-sword scale multiplier (0.45-1.65, default 1.15) without resizing the sky dome."
      },
      "domeRadius": {
        "type": "number",
        "min": 0.5,
        "max": 1.5,
        "default": 1,
        "meaning": "Sky-dome radius multiplier for the 40 suspended magic circles (0.50-1.50, default 1.00)."
      },
      "intensity": {
        "type": "number",
        "min": 0.4,
        "max": 2,
        "default": 1.05,
        "meaning": "Overall luminance multiplier across swords, magic circles, plunge beams, and ground impacts (0.40-2.00, default 1.05)."
      },
      "trailLength": {
        "type": "number",
        "min": 0.25,
        "max": 2,
        "default": 1.2,
        "meaning": "Plunge plasma beam and sonic-boom trail persistence multiplier (0.25-2.00, default 1.20)."
      },
      "dissolveDrift": {
        "type": "number",
        "min": 0.25,
        "max": 2.2,
        "default": 1.15,
        "meaning": "Upward drift distance multiplier for closing golden dissolve shards and dust (0.25-2.20, default 1.15)."
      },
      "glowIntensity": {
        "type": "number",
        "min": 0,
        "max": 2.2,
        "default": 1,
        "meaning": "Built-in calibrated Level-2 selective linear glow strength (0-2.2, default 1.0); 0 disables offscreen glow passes."
      },
      "secondaryColor": {
        "type": "color",
        "default": "#ffca3a",
        "format": "#RRGGBB",
        "meaning": "Independent accent color for the 40 outer magic circle rings, sword crossguards/hilts, and orbital dome arcs (default #ffca3a)."
      },
      "quality": {
        "enum": [
          "high",
          "medium",
          "low"
        ],
        "default": "high"
      }
    },
    "sha256": "c4d03aecbebd6574746662064177146502bbf7825352a28342ae53f2c3aa7b65"
  },
  {
    "id": "rainbow-arrow",
    "name": {
      "zh": "七彩箭",
      "en": "Rainbow Arrow"
    },
    "category": "projectile",
    "description": {
      "zh": "光弓拉滿聚能射出七彩光箭，箭尾彩帶隨飛行飄動，命中瞬間炸開衝擊波與散落彩晶。",
      "en": "A glowing bow fires a rainbow arrow with flowing ribbons that bursts into shockwaves and falling crystals on impact."
    },
    "schools": [
      "arcane",
      "light"
    ],
    "type": "scene-object",
    "playback": "single-shot-or-game-projectile",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "stop",
      "hit",
      "fire",
      "setDirection",
      "setEndpoints",
      "setContinuous",
      "getTipOffset",
      "getTipWorldPosition",
      "dispose",
      "setOptions",
      "seek",
      "prewarm",
      "render"
    ],
    "parameters": {
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "type": "number",
        "min": 0.125,
        "max": 1,
        "default": 1,
        "meaning": "Decorative charge needles, flight stardust, and impact crystal rain density multiplier (0.125-1.0, default 1.0)."
      },
      "glowIntensity": {
        "type": "number",
        "min": 0,
        "max": 2.2,
        "default": 1,
        "meaning": "Calibrated Level-2 selective linear glow strength (0-2.2, default 1.0); 0 disables offscreen glow passes."
      },
      "waveSpeed": {
        "type": "number",
        "min": 0.25,
        "max": 2.5,
        "default": 1,
        "meaning": "Rainbow ribbon tail undulation and flight slipstream speed multiplier (0.25-2.5, default 1.0)."
      },
      "waveAmp": {
        "type": "number",
        "min": 0.2,
        "max": 2,
        "default": 1,
        "meaning": "Ribbon wave displacement amplitude multiplier along the arrow tail (0.2-2.0, default 1.0)."
      },
      "tailSpread": {
        "type": "number",
        "min": 0.5,
        "max": 1.8,
        "default": 1,
        "meaning": "Radial flare spread multiplier of the rainbow tail ribbons and aurora wake (0.5-1.8, default 1.0)."
      },
      "intensity": {
        "type": "number",
        "min": 0.45,
        "max": 1.85,
        "default": 1.05,
        "meaning": "Overall bow, arrowhead, rainbow ribbon, and impact luminance multiplier (0.45-1.85, default 1.05)."
      },
      "starIntensity": {
        "type": "number",
        "min": 0,
        "max": 2,
        "default": 1.15,
        "meaning": "Arrowhead diffraction flares, twinkling stars, and impact starburst intensity multiplier (0-2.0, default 1.15)."
      },
      "saturation": {
        "type": "number",
        "min": 0.5,
        "max": 1.6,
        "default": 1.15,
        "meaning": "Rainbow spectrum chroma saturation multiplier (0.5-1.6, default 1.15)."
      },
      "colorCore": {
        "type": "color",
        "default": "#f6fcff",
        "format": "#RRGGBB",
        "meaning": "Incandescent crystal arrow core, braided light waist, and starburst highlight color."
      },
      "colorMagenta": {
        "type": "color",
        "default": "#ff1a8c",
        "format": "#RRGGBB",
        "meaning": "Primary vibrant magenta spectrum stop across ribbons, bow aura, and impact arcs."
      },
      "colorGold": {
        "type": "color",
        "default": "#ffe429",
        "format": "#RRGGBB",
        "meaning": "Luminous gold spectrum stop across warm painterly tail ribbons and sunburst lances."
      },
      "colorEmerald": {
        "type": "color",
        "default": "#00f296",
        "format": "#RRGGBB",
        "meaning": "Emerald-mint spectrum stop weaving through ribbons, shock rings, and crystal shards."
      },
      "colorCyan": {
        "type": "color",
        "default": "#00d8ff",
        "format": "#RRGGBB",
        "meaning": "Electric cyan spectrum stop highlighting slipstream cones, pierce bells, and facets."
      },
      "colorViolet": {
        "type": "color",
        "default": "#7b2cff",
        "format": "#RRGGBB",
        "meaning": "Deep violet spectrum stop giving contrast, dark ribbon folds, and space-glass edges."
      },
      "quality": {
        "enum": [
          "ultra",
          "high",
          "medium"
        ],
        "default": "ultra"
      }
    },
    "sha256": "2f147cb97d1c73d73c6566055bf77e8e31558af7f92b19260dfbf9c8ec55ff6e"
  },
  {
    "id": "plasma-dart",
    "name": {
      "zh": "雷霆電漿尖矢",
      "en": "Thunder Plasma Dart"
    },
    "category": "projectile",
    "description": {
      "zh": "磁軌聚能射出高速電漿尖矢，拖著紫青閃電直線飛馳，命中引落天雷炸裂地面，最後電花閃爍消散。",
      "en": "A railgun surge fires a high-speed plasma dart trailing crackling lightning that calls down a sky thunderbolt on impact, then flickers away in sparks."
    },
    "schools": [
      "storm",
      "arcane"
    ],
    "type": "scene-object",
    "playback": "single-shot-or-game-projectile",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "stop",
      "hit",
      "launch",
      "aim",
      "setDirection",
      "setProjectileState",
      "setImpactSurface",
      "recycle",
      "getTipWorldPosition",
      "getLightIntensity",
      "dispose",
      "setOptions",
      "seek",
      "prewarm"
    ],
    "parameters": {
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "type": "number",
        "min": 0.125,
        "max": 1,
        "default": 1,
        "meaning": "Decorative ballistic electric sparks and drifting ion dust density multiplier (0.125-1.00, default 1.00); main spearhead, lightning arcs, and sky thunderbolt stay intact."
      },
      "intensity": {
        "type": "number",
        "min": 0.45,
        "max": 1.85,
        "default": 1.12,
        "meaning": "Overall luminance multiplier across the railgun forge, plasma dart, fractal lightning arcs, and sky thunderbolt detonation (0.45-1.85, default 1.12)."
      },
      "arcChaos": {
        "type": "number",
        "min": 0.35,
        "max": 1.85,
        "default": 1.1,
        "meaning": "Fractal kink turbulence and jagged electric arc displacement amplitude across charge, flight, and impact lightning (0.35-1.85, default 1.10)."
      },
      "flickerRate": {
        "type": "number",
        "min": 0.4,
        "max": 2,
        "default": 1,
        "meaning": "High-voltage strobe frequency and electric arc restrike flicker tempo multiplier (0.40-2.00, default 1.00)."
      },
      "trailIntensity": {
        "type": "number",
        "min": 0,
        "max": 1.8,
        "default": 1.05,
        "meaning": "World-space curved helical plasma stream, forked wake lightning, and ozone trail intensity multiplier (0.00-1.80, default 1.05); 0 hides the flight trail."
      },
      "impactScale": {
        "type": "number",
        "min": 0.5,
        "max": 1.7,
        "default": 1,
        "meaning": "Independent scale multiplier for the impact Lichtenberg ground rupture, EMP cyclone, and forked storm cage without altering flight distance (0.50-1.70, default 1.00)."
      },
      "glowIntensity": {
        "type": "number",
        "min": 0,
        "max": 2,
        "default": 1,
        "meaning": "Single-pass volumetric optical glow intensity around the muzzle ignition flash, dart corona, and impact starburst (0.00-2.00, default 1.00)."
      },
      "colorCore": {
        "type": "color",
        "default": "#f7fdff",
        "format": "#RRGGBB",
        "meaning": "Incandescent white-hot inner lightning core, spearhead spine, and flash center color."
      },
      "colorPrimary": {
        "type": "color",
        "default": "#2ae2ff",
        "format": "#RRGGBB",
        "meaning": "Primary electric plasma cyan color across railgun calipers, dart shell, helical streams, and sky thunderbolt."
      },
      "colorMid": {
        "type": "color",
        "default": "#5e2bff",
        "format": "#RRGGBB",
        "meaning": "Mid-tone high-voltage indigo-violet corona bridging the bright cyan arcs and deep ozone body."
      },
      "colorDeep": {
        "type": "color",
        "default": "#0c042b",
        "format": "#RRGGBB",
        "meaning": "Deep shadow indigo tone grounding the solid dart bevels, scorched impact crater, and ozone storm vapor."
      },
      "colorAccent": {
        "type": "color",
        "default": "#b64cff",
        "format": "#RRGGBB",
        "meaning": "Secondary electric violet accent highlighting forked lightning branches, capacitor fins, and impact shock tendrils."
      },
      "travelSpeed": {
        "type": "number",
        "min": 4,
        "max": 80,
        "default": 24,
        "meaning": "Constant linear projectile travel velocity in units per second (4-80, default 24); zero ease-in or ease-out braking."
      },
      "chargeDuration": {
        "type": "number",
        "min": 0,
        "max": 0.85,
        "default": 0.38,
        "meaning": "Railgun muzzle anticipation duration in seconds (0-0.85, default 0.38; set 0 for instant cast)."
      },
      "impactDuration": {
        "type": "number",
        "min": 0.35,
        "max": 3,
        "default": 1.65,
        "meaning": "Post-impact sky thunderbolt and storm-cage clear-out duration in seconds (0.35-3.0, default 1.65)."
      },
      "skyBoltHeight": {
        "type": "number",
        "min": 0,
        "max": 14.5,
        "default": 8.5,
        "meaning": "Overhead orbital sky thunderbolt height on impact (0-14.5, default 8.5; set 0 for indoor/ceiling-safe casts)."
      },
      "flightMode": {
        "enum": [
          "linear",
          "accelerate"
        ],
        "default": "linear",
        "meaning": "Linear constant-speed flight or monotonically accelerating railgun boost without braking."
      },
      "forwardAxis": {
        "enum": [
          "+x",
          "+z"
        ],
        "default": "+x",
        "meaning": "Local projectile forward axis (+x library convention or +z Three.js Object3D.lookAt convention)."
      },
      "holdCharge": {
        "type": "boolean",
        "default": false,
        "meaning": "Hold at full railgun overcharge until fx.launch() is called."
      },
      "impactSurface": {
        "enum": [
          "ground",
          "normal",
          "air"
        ],
        "default": "ground",
        "meaning": "Impact detonation alignment mode: world-up ground crater, hit-surface normal, or mid-air zero-decal burst."
      },
      "quality": {
        "enum": [
          "high",
          "medium",
          "low"
        ],
        "default": "high"
      }
    },
    "sha256": "96d7c22dee6cc31517a836d33b170945fe3516ff496aa1155be5e85fa0964bc3"
  },
  {
    "id": "energy-shield",
    "name": {
      "zh": "能量護盾",
      "en": "Energy Shield"
    },
    "category": "shield",
    "description": {
      "zh": "藍粉六角能量塊由下往上聚成發光球盾，維持時會輕微浮動，結束前爆出閃電並碎裂飛散。",
      "en": "Blue-to-rose hexagonal energy tiles assemble into a glowing sphere shield that gently drifts while active, then crackles with lightning and shatters."
    },
    "schools": [
      "arcane",
      "storm"
    ],
    "type": "scene-object",
    "playback": "single-shot-or-game-shield",
    "level": "low",
    "methods": [
      "update",
      "reset",
      "stop",
      "hit",
      "triggerHit",
      "shatter",
      "release",
      "setHealthRatio",
      "recycle",
      "getHitboxInfo",
      "containsPoint",
      "isInShatterRange",
      "getLightIntensity",
      "dispose",
      "setOptions",
      "seek",
      "prewarm"
    ],
    "parameters": {
      "size": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "type": "number",
        "min": 0.125,
        "max": 1,
        "default": 1,
        "meaning": "Decorative shatter crystal splinters and energy sparks density multiplier (0.125-1.00, default 1.00); main hex dome stays intact."
      },
      "sustainDuration": {
        "type": "number",
        "min": 0.5,
        "max": 15,
        "default": 5,
        "meaning": "Active shield sustain duration in seconds before ending lightning overload and shatter (0.50-15.00, default 5.00)."
      },
      "intensity": {
        "type": "number",
        "min": 0.45,
        "max": 1.85,
        "default": 1.12,
        "meaning": "Overall luminance multiplier across the geodesic hex armor, Fresnel shell, ending lightning, and shatter splinters (0.45-1.85, default 1.12)."
      },
      "glowIntensity": {
        "type": "number",
        "min": 0,
        "max": 2,
        "default": 1,
        "meaning": "Calibrated outer corona halo and Fresnel rim glow strength (0.00-2.00, default 1.00); 0 disables the outer halo."
      },
      "lightningIntensity": {
        "type": "number",
        "min": 0,
        "max": 2,
        "default": 1.15,
        "meaning": "Ending-only relentless high-frequency forked lightning arc intensity during pre-shatter and shatter (0.00-2.00, default 1.15)."
      },
      "lightningFlickerRate": {
        "type": "number",
        "min": 0.4,
        "max": 2.2,
        "default": 1,
        "meaning": "Stepped ending lightning re-routing and strobe flicker tempo multiplier (0.40-2.20, default 1.00)."
      },
      "tileDriftAmp": {
        "type": "number",
        "min": 0,
        "max": 2,
        "default": 1,
        "meaning": "Dynamic magnetic-levitation micro-drift amplitude for hex armor tiles and floating rim plates during sustain (0.00-2.00, default 1.00)."
      },
      "rimBlend": {
        "type": "number",
        "min": 0,
        "max": 1,
        "default": 1,
        "meaning": "Dual-tone sapphire-to-rose-violet Fresnel rim blend factor (0.00-1.00, default 1.00); 0 gives a monochrome primary shield."
      },
      "shatterForce": {
        "type": "number",
        "min": 0.4,
        "max": 2,
        "default": 1,
        "meaning": "Outward shatter velocity and scatter reach multiplier for hex tiles, jewel splinters, and sparks (0.40-2.00, default 1.00)."
      },
      "integrity": {
        "type": "number",
        "min": 0,
        "max": 1,
        "default": 1,
        "meaning": "Gameplay shield HP integrity ratio (0.00-1.00, default 1.00); lower values reveal glowing stress faults and overload tremor."
      },
      "colorCore": {
        "type": "color",
        "default": "#fff2e8",
        "format": "#RRGGBB",
        "meaning": "Incandescent highlight core color for flash spikes, lightning spines, and hot bevel edges."
      },
      "colorPrimary": {
        "type": "color",
        "default": "#2478ff",
        "format": "#RRGGBB",
        "meaning": "Primary translucent sapphire glass body color across the hexagonal armor shell."
      },
      "colorGrid": {
        "type": "color",
        "default": "#68eeff",
        "format": "#RRGGBB",
        "meaning": "Crisp inner hexagonal grid wireframe, node glint, and electric arc cyan color."
      },
      "colorMid": {
        "type": "color",
        "default": "#9a5eff",
        "format": "#RRGGBB",
        "meaning": "Mid-angle vibrant orchid-violet Fresnel transition bridging the sapphire core and warm silhouette rim."
      },
      "colorRim": {
        "type": "color",
        "default": "#ff8db4",
        "format": "#RRGGBB",
        "meaning": "Grazing silhouette rose-peach Fresnel rim, outer floating plates, and shatter crack tint."
      },
      "radius": {
        "type": "number",
        "min": 0.5,
        "max": 10,
        "default": 2.2,
        "meaning": "Base gameplay shield sphere radius at size=1 in local scene units (0.5-10, default 2.2)."
      },
      "centerY": {
        "type": "number",
        "min": 0,
        "max": 10,
        "default": 2.45,
        "meaning": "Local Y elevation above ground plane at size=1 (0-10, default 2.45; set 0 when attaching directly to a character torso)."
      },
      "shatterRangeMult": {
        "type": "number",
        "min": 1,
        "max": 3.5,
        "default": 1.75,
        "meaning": "Shatter AoE blast radius multiplier relative to shield radius (1.0-3.5, default 1.75)."
      },
      "startDuration": {
        "type": "number",
        "min": 0.05,
        "max": 3,
        "default": 0.5,
        "meaning": "Act 1 bottom-to-top hex dome deployment duration in seconds (0.05-3.0, default 0.50)."
      },
      "shatterDuration": {
        "type": "number",
        "min": 0.15,
        "max": 4,
        "default": 1,
        "meaning": "Act 3 rapid lightning-breakdown and shatter burst duration in seconds (0.15-4.0, default 1.00)."
      },
      "deployActiveRatio": {
        "type": "number",
        "min": 0,
        "max": 1,
        "default": 0.72,
        "meaning": "Fraction of startDuration when gameplay barrier protection activates (0-1, default 0.72)."
      },
      "shatterDamageDelay": {
        "type": "number",
        "min": 0,
        "max": 4,
        "default": 0.06,
        "meaning": "Seconds after shatter onset when AoE shatter damage/knockback window triggers (default 0.06)."
      },
      "infiniteSustain": {
        "type": "boolean",
        "default": false,
        "meaning": "Keep the shield active indefinitely until fx.shatter() or fx.release()/fx.stop() is called."
      },
      "tileDriftSpeed": {
        "type": "number",
        "min": 0,
        "max": 3,
        "default": 1,
        "meaning": "Sustain hex-tile magnetic-levitation oscillation tempo multiplier (0-3.0, default 1.0)."
      },
      "showGroundCaustic": {
        "type": "boolean",
        "default": true,
        "meaning": "Render the dappled hexagonal ground caustic projection beneath the floating shield."
      },
      "frustumCulled": {
        "type": "boolean",
        "default": true,
        "meaning": "Automatic camera frustum culling for off-screen shields in Web games (default true)."
      },
      "quality": {
        "enum": [
          "high",
          "medium",
          "low"
        ],
        "default": "high"
      }
    },
    "sha256": "d6eecf68e71cb38d1d06971102e72e5431186ecf512e1b82990bed504f14b018"
  },
  {
    "id": "xianxia-sword-rain",
    "name": {
      "zh": "修仙劍雨",
      "en": "Xianxia Sword Rain"
    },
    "category": "area",
    "description": {
      "zh": "巨型八卦法陣在烏雲高空展開，數百把飛劍接連落下炸出衝擊波與地裂，最後從劍尾化光消散。",
      "en": "A giant magic array opens high in storm clouds as hundreds of swords rain down with shockwaves and cracks, then dissolve from the hilt into rising light."
    },
    "schools": [
      "arcane",
      "storm"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "cancel",
      "dispose",
      "setOptions",
      "seek",
      "prewarm",
      "render",
      "getImpactSchedule",
      "getActiveParticleCount",
      "setStrikes",
      "setGroundHeightFn",
      "onImpact",
      "onPhaseChange"
    ],
    "parameters": {
      "size": {
        "min": 0.25,
        "max": 3,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "type": "number",
        "min": 0.25,
        "max": 1,
        "default": 1,
        "meaning": "Decorative basalt debris, ballistic sparks, cloud mist, and spirit mote density multiplier (0.25-1.00, default 1.00); all swords and shockwaves stay intact."
      },
      "areaRadius": {
        "type": "number",
        "min": 6,
        "max": 80,
        "default": 30,
        "meaning": "Battlefield sword-rain impact radius in local scene units (5-100, UI slider 6-80, default 30.0)."
      },
      "skyHeight": {
        "type": "number",
        "min": 16,
        "max": 100,
        "default": 40,
        "meaning": "Sky magic array and storm vortex canopy elevation in local scene units (12-120, UI slider 16-100, default 40.0)."
      },
      "swordCount": {
        "type": "integer",
        "min": 40,
        "max": 360,
        "default": 220,
        "meaning": "Total number of 3D flying swords summoned and rained down during the ultimate skill (40-360, default 220)."
      },
      "swordScale": {
        "type": "number",
        "min": 0.35,
        "max": 2.2,
        "default": 0.72,
        "meaning": "Individual sculpted Xianxia sword scale multiplier (0.30-2.20, default 0.72) without resizing the battlefield."
      },
      "intensity": {
        "type": "number",
        "min": 0.45,
        "max": 1.85,
        "default": 1.04,
        "meaning": "Overall emissive luminance multiplier across the sky array, swords, shockwaves, and bedrock cracks (0.45-1.85, default 1.04)."
      },
      "trailLength": {
        "type": "number",
        "min": 0.35,
        "max": 2.5,
        "default": 1.25,
        "meaning": "Sword-qi comet trail and ground-impact vertical plasma streak length multiplier (0.35-2.50, default 1.25)."
      },
      "dissolveDrift": {
        "type": "number",
        "min": 0.35,
        "max": 2.5,
        "default": 1.2,
        "meaning": "Upward and radial drift multiplier for Act 3 sword-tail dissolution spirit slivers and stardust motes (0.35-2.50, default 1.20)."
      },
      "glowIntensity": {
        "type": "number",
        "min": 0,
        "max": 2,
        "default": 1,
        "meaning": "Built-in calibrated Level-2 selective linear glow strength (0.00-2.00, default 1.00); 0 disables offscreen glow passes."
      },
      "fallOrder": {
        "type": "enum",
        "enum": [
          "inside-out",
          "random"
        ],
        "default": "inside-out",
        "meaning": "Spatial order in which flying swords summon and impact across the battlefield (\"inside-out\" expands outward from center; \"random\" scatters impacts uniformly at random)."
      },
      "colorCore": {
        "type": "color",
        "default": "#f6feff",
        "format": "#RRGGBB",
        "meaning": "White-hot inner core highlight across sky runes, sword fuller spines, lightning cores, and impact flashes."
      },
      "colorPrimary": {
        "type": "color",
        "default": "#24b4ff",
        "format": "#RRGGBB",
        "meaning": "Primary celestial qi color driving the sky formation, sword energy, shockwaves, and tectonic fissure glow."
      },
      "colorAccent": {
        "type": "color",
        "default": "#82f0ff",
        "format": "#RRGGBB",
        "meaning": "Secondary bright accent color for inner mandala calligraphy, shock crowns, slash arcs, and fissure rims."
      },
      "colorSteel": {
        "type": "color",
        "default": "#9fbde0",
        "format": "#RRGGBB",
        "meaning": "Forged metallic steel tone on the sculpted 3D sword bevels, crossguard scrollwork, and pommel."
      },
      "colorDeep": {
        "type": "color",
        "default": "#0d2868",
        "format": "#RRGGBB",
        "meaning": "Deep shadow indigo grounding sword metal contrast, shockwave dust troughs, and deep parallax bedrock chasms."
      },
      "colorCloud": {
        "type": "color",
        "default": "#0c1528",
        "format": "#RRGGBB",
        "meaning": "Ink-wash storm canopy and mountain cloud-sea body color framing the colossal sky formation."
      },
      "colorSpark": {
        "type": "color",
        "default": "#b8f8ff",
        "format": "#RRGGBB",
        "meaning": "Luminous color of ballistic impact sparks, sword-tail dissolution burn edges, and rising Act 3 spirit motes."
      },
      "landingPattern": {
        "type": "enum",
        "enum": [
          "circle",
          "ring",
          "cluster",
          "line"
        ],
        "default": "circle",
        "meaning": "Spatial distribution pattern of sword landing coordinates across the battlefield."
      },
      "timingMode": {
        "type": "enum",
        "enum": [
          "waves",
          "uniform",
          "crescendo"
        ],
        "default": "waves",
        "meaning": "Temporal rhythm of sword drops during Act 2."
      },
      "innerRadius": {
        "type": "number",
        "min": 0,
        "max": 80,
        "default": 0,
        "meaning": "Optional inner exclusion radius in local scene units (0-80, default 0)."
      },
      "groundY": {
        "type": "number",
        "min": -50,
        "max": 50,
        "default": 0,
        "meaning": "Base ground impact plane Y elevation in local scene units (default 0)."
      },
      "quality": {
        "enum": [
          "high",
          "medium",
          "low",
          "auto"
        ],
        "default": "high"
      }
    },
    "sha256": "85e88552cde3f428ed4d43f180ec3cb10b2bfcededb5f92f061cd4646cd2ea2a"
  },
  {
    "id": "fierce-slash",
    "name": {
      "zh": "強烈斬擊！",
      "en": "Fierce Slash"
    },
    "category": "area",
    "description": {
      "zh": "瞬間揮出 1 至 3 段烈金青電立體連斬，正反手交錯伴隨朱紅焰墨飛濺與貼地焦裂，化作殘墨火星消散。",
      "en": "Unleashes 1 to 3 instant golden-cyan 3D combo slashes with crimson ink splatter and flat glowing ground cracks before fading into embers."
    },
    "schools": [
      "fire",
      "storm"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions",
      "seek",
      "setTime",
      "trigger",
      "cancel",
      "getHitSchedule",
      "getHitVolume",
      "isPointInRange",
      "setLayerVisible",
      "getLayerNames",
      "prewarm",
      "render"
    ],
    "parameters": {
      "size": {
        "min": 0.25,
        "max": 3,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "comboMode": {
        "type": "enum",
        "enum": [
          "triple",
          "double",
          "single"
        ],
        "default": "triple",
        "meaning": "Consecutive slash choreography (\"triple\" = forehand diagonal -> backhand diagonal X-cross -> wide horizontal finisher; \"double\" = forehand -> backhand; \"single\" = one heavy cleave)."
      },
      "hitTiming": {
        "type": "number",
        "min": 0.05,
        "max": 0.55,
        "default": 0.13,
        "meaning": "Impact apex timing per strike in visual seconds (0.05-0.55, default 0.13s); stays 1-to-1 synced with onHit() and every cleave sweep."
      },
      "hitRange": {
        "type": "number",
        "min": 1.5,
        "max": 7,
        "default": 3.2,
        "meaning": "Base slash reach and damage sector radius in local scene units (1.2-10.0, UI slider 1.5-7.0, default 3.2)."
      },
      "hitArcAngle": {
        "type": "number",
        "min": 110,
        "max": 360,
        "default": 240,
        "meaning": "Visual cleave arc sweep and matching combat hitbox sector angle in degrees (100-360, UI slider 110-360, default 240)."
      },
      "intensity": {
        "type": "number",
        "min": 0.5,
        "max": 1.8,
        "default": 1.08,
        "meaning": "Overall emissive luminance multiplier across the blade airfoil, outer plasma rim, shards, and ground fissures (0.45-2.0, default 1.08)."
      },
      "bladeVolume": {
        "type": "number",
        "min": 0.45,
        "max": 1.8,
        "default": 1,
        "meaning": "3D blade bevel thickness and shock-shell vertical arch multiplier (0.4-2.0, default 1.0)."
      },
      "splatterDensity": {
        "type": "number",
        "min": 0.15,
        "max": 1.5,
        "default": 1,
        "meaning": "Density and coverage of the braided crimson cel-lacquer wave and ink-outlined splatter beads (0.0-1.5, default 1.0)."
      },
      "inkContrast": {
        "type": "number",
        "min": 0.2,
        "max": 1.5,
        "default": 1.05,
        "meaning": "Sumi-e calligraphic ink backbone and outline contrast strength (0.0-1.6, default 1.05)."
      },
      "windStrength": {
        "type": "number",
        "min": 0,
        "max": 1.6,
        "default": 1,
        "meaning": "Visibility and opacity of the 3D volumetric supersonic shock dome and ground wind-dust curtain (0.0-1.8, default 1.0)."
      },
      "cyanBalance": {
        "type": "number",
        "min": 0,
        "max": 1.6,
        "default": 1,
        "meaning": "Outer supersonic electric-cyan plasma ionization rim balance (0.0-1.8, default 1.0)."
      },
      "glowIntensity": {
        "type": "number",
        "min": 0,
        "max": 2,
        "default": 1,
        "meaning": "Built-in calibrated Level-2 selective linear glow strength (0.0-2.0, default 1.0); 0 skips offscreen glow passes."
      },
      "colorPrimary": {
        "type": "color",
        "default": "#ffb42e",
        "format": "#RRGGBB",
        "meaning": "Primary slash color driving the blade body, orbital speed arcs, heated ground cracks, and automatically harmonized white-hot core, ink-flame wake, and splatter beads."
      },
      "colorCyan": {
        "type": "color",
        "default": "#24e8ff",
        "format": "#RRGGBB",
        "meaning": "Outer supersonic edge energy color driving the ionization rim wave, Mach shock rings, sparks, and automatically harmonized shock-dome wind mist."
      },
      "hitCount": {
        "type": "integer",
        "min": 1,
        "max": 3,
        "default": 1,
        "meaning": "Sub-hit count when comboMode is \"single\" (1-3, default 1)."
      },
      "hitHeight": {
        "type": "number",
        "min": 0.8,
        "max": 8,
        "default": 2.6,
        "meaning": "Vertical hitbox height ceiling in local scene units (0.8-8.0, default 2.6)."
      },
      "arcSpan": {
        "type": "number",
        "min": 0.5,
        "max": 1.8,
        "default": 1,
        "meaning": "Radial span multiplier for the cleave reach and synchronized hitbox radius (0.5-1.8, default 1.0)."
      },
      "forwardAxis": {
        "type": "enum",
        "enum": [
          "+z",
          "+x"
        ],
        "default": "+z",
        "meaning": "Local forward attack axis (\"+z\" default or \"+x\")."
      },
      "outputColorSpace": {
        "type": "enum",
        "enum": [
          "auto",
          "linear",
          "srgb"
        ],
        "default": "auto",
        "meaning": "Color encoding mode (\"auto\" outputs sRGB for direct rendering and switches to linear HDR inside fx.render(); \"linear\" for external HDR bloom composers; \"srgb\" for direct forward games)."
      },
      "quality": {
        "enum": [
          "high",
          "medium",
          "low",
          "auto"
        ],
        "default": "high"
      }
    },
    "sha256": "152382685a0e990474e0e097f60e9466fd10d307207305f4bac31a50f8ef579f"
  },
  {
    "id": "crimson-slash-hit",
    "name": {
      "zh": "熾紅斬擊命中",
      "en": "Crimson Slash Hit"
    },
    "category": "burst",
    "description": {
      "zh": "刀鋒打中瞬間炸開白金星芒與緋紅斜切裂痕，伴隨旋轉紅弧、電光與火星飛散，最後化作輕煙與餘燼消散。",
      "en": "A golden-white starburst and crimson slash tear burst open on impact, spinning red arcs, lightning, and sparks before fading into smoke and embers."
    },
    "schools": [
      "fire",
      "storm"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "low",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions",
      "seek",
      "setTime",
      "playAt",
      "cancel",
      "getTimeline",
      "getHitSchedule",
      "getActiveHitboxes",
      "isHitWindowActive",
      "testSphereHit",
      "setLayerVisible",
      "setAllLayersVisible",
      "getLayerNames",
      "prewarm",
      "render"
    ],
    "parameters": {
      "size": {
        "min": 0.35,
        "max": 2.2,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "type": "number",
        "min": 0.25,
        "max": 1,
        "default": 1,
        "meaning": "GPU-analytic particle density ratio for rays, sparks, charred shards, and rising embers (0.25-1.0, default 1.0); hero cut and starburst stay intact."
      },
      "hueShiftDeg": {
        "type": "number",
        "min": 0,
        "max": 360,
        "default": 0,
        "meaning": "Single-slider global hue rotation in degrees (0-360, default 0) that harmonizes all 16 layers cleanly while preserving white-hot core readability."
      },
      "saturation": {
        "type": "number",
        "min": 0,
        "max": 2,
        "default": 1,
        "meaning": "Global color saturation multiplier (0.0-2.0, default 1.0); lowering creates a cold monochrome ink-silver slash impact."
      },
      "cutLength": {
        "type": "number",
        "min": 1.6,
        "max": 7.5,
        "default": 4.4,
        "meaning": "Diagonal blade-cut fissure length in local scene units (1.6-7.5, default 4.4), synchronized 1-to-1 with the oriented 3D slash hitbox."
      },
      "impactRadius": {
        "type": "number",
        "min": 0.6,
        "max": 3.2,
        "default": 1.55,
        "meaning": "Impact starburst, shock-arc, and spark burst radius in local scene units (0.6-3.2, default 1.55), synchronized 1-to-1 with the core hit sphere."
      },
      "cutAngleDeg": {
        "type": "number",
        "min": -85,
        "max": 85,
        "default": -26,
        "meaning": "Roll angle in degrees (-85 to 85, default -26) orienting the diagonal cut fissure, cross needle, spark fan, and 3D hitbox together."
      },
      "hitTime": {
        "type": "number",
        "min": 0,
        "max": 0.25,
        "default": 0,
        "meaning": "Delay in seconds before the impact burst fires (0.0-0.25, default 0.0 for instant on-contact hit), synced 1-to-1 with onHit() and camera shake."
      },
      "hitWindowDuration": {
        "type": "number",
        "min": 0.04,
        "max": 0.3,
        "default": 0.12,
        "meaning": "Active combat hit-window duration in seconds (0.04-0.30, default 0.12) queried via isHitWindowActive(), getActiveHitboxes(), and testSphereHit()."
      },
      "intensity": {
        "type": "number",
        "min": 0.45,
        "max": 1.85,
        "default": 1.12,
        "meaning": "Overall emissive luminance multiplier across the starburst core, blade fissure, crackle veins, and sparks (0.45-1.85, default 1.12)."
      },
      "brushContrast": {
        "type": "number",
        "min": 0,
        "max": 1.5,
        "default": 1,
        "meaning": "Painterly calligraphic ink rim, splatter contrast, and dry-brush groove strength (0.0-1.5, default 1.0)."
      },
      "sparkEnergy": {
        "type": "number",
        "min": 0.25,
        "max": 2,
        "default": 1,
        "meaning": "Outward velocity multiplier for lance rays, directional hit sparks, and explosive cinder shards (0.25-2.0, default 1.0)."
      },
      "glowIntensity": {
        "type": "number",
        "min": 0,
        "max": 2,
        "default": 1,
        "meaning": "Built-in calibrated Level-2 selective linear glow strength (0.0-2.0, default 1.0); 0 skips offscreen glow passes."
      },
      "colorCrimson": {
        "type": "color",
        "default": "#d8161a",
        "format": "#RRGGBB",
        "meaning": "Primary slash-hit color driving the diagonal cut tear, rotating broken shock-sickles, splash ribbons, and ground bounce while automatically harmonizing the charred ink rim and air-shear smoke."
      },
      "colorGold": {
        "type": "color",
        "default": "#ffb426",
        "format": "#RRGGBB",
        "meaning": "Inner burst flame color driving the starburst flare, angular fracture crackle, and bright sparks while automatically harmonizing the incandescent white-gold core."
      },
      "cutPitchDeg": {
        "type": "number",
        "min": -45,
        "max": 45,
        "default": 8,
        "meaning": "Vertical pitch tilt angle in degrees (-45 to 45, default 8) for the 3D slash-hit plane."
      },
      "originHeight": {
        "type": "number",
        "min": 0,
        "max": 8,
        "default": 1.55,
        "meaning": "Local height above groundY where the slash-hit core sits (0-8, default 1.55); playAt() derives this automatically from hitPoint.y - groundY."
      },
      "duration": {
        "type": "number",
        "min": 0.45,
        "max": 1.8,
        "default": 0.9,
        "meaning": "Total visual duration in seconds at speed 1 (0.45-1.80, default 0.90)."
      },
      "forwardAxis": {
        "type": "enum",
        "enum": [
          "+z",
          "+x"
        ],
        "default": "+z",
        "meaning": "Local forward axis (\"+z\" default or \"+x\")."
      },
      "outputColorSpace": {
        "type": "enum",
        "enum": [
          "auto",
          "linear",
          "srgb"
        ],
        "default": "auto",
        "meaning": "Color encoding mode (\"auto\" outputs sRGB for direct rendering and switches to linear HDR inside fx.render(); \"linear\" for external HDR bloom composers; \"srgb\" for direct forward games)."
      },
      "quality": {
        "enum": [
          "high",
          "medium",
          "low",
          "auto"
        ],
        "default": "high"
      }
    },
    "sha256": "650bc96ab4d1623e422dd5bd3f1886df59cdcd95e41d6ace31c90bd4978d70f9"
  },
  {
    "id": "energy-tornado",
    "name": {
      "zh": "能量龍捲",
      "en": "Energy Tornado"
    },
    "category": "vortex",
    "description": {
      "zh": "藍白能量龍捲瞬間捲起並扭動旋轉，帶起黑影風刃、閃電與飛石，維持一段時間後急速散去。",
      "en": "A cyan-white energy tornado erupts and twists into motion, whipping up dark wind blades, lightning, and debris before rapidly fading."
    },
    "schools": [
      "storm",
      "arcane"
    ],
    "type": "scene-object",
    "playback": "single-shot-or-boss-cyclone",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "stop",
      "hit",
      "release",
      "setPosition",
      "setTargetPosition",
      "setVelocity",
      "setSustainDuration",
      "isDamageActive",
      "getHitbox",
      "containsPoint",
      "getPullForce",
      "getLightIntensity",
      "getLayerNames",
      "setLayerVisible",
      "dispose",
      "setOptions",
      "seek",
      "setTime",
      "prewarm"
    ],
    "parameters": {
      "size": {
        "min": 0.3,
        "max": 2.5,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "type": "number",
        "min": 0.2,
        "max": 1,
        "default": 1,
        "meaning": "GPU-instanced particle density ratio for comet sparks, obsidian debris chips, star motes, and ground wake dust (0.20-1.00, default 1.00)."
      },
      "sustainDuration": {
        "type": "number",
        "min": 0.5,
        "max": 15,
        "default": 5,
        "meaning": "Controllable active tornado sustain duration in seconds before the 1.0s rapid dissipation phase (0.50-15.00, default 5.00)."
      },
      "funnelWidth": {
        "type": "number",
        "min": 0.55,
        "max": 3.5,
        "default": 1.4,
        "meaning": "Tornado funnel diameter and spiral ribbon radial width multiplier (0.55-3.50, default 1.40)."
      },
      "swayAmount": {
        "type": "number",
        "min": 0,
        "max": 4.5,
        "default": 1.5,
        "meaning": "S-curve helical spine sway amplitude across the tornado column (0.00-4.50, default 1.50)."
      },
      "spinSpeed": {
        "type": "number",
        "min": 0.25,
        "max": 2.5,
        "default": 1,
        "meaning": "Angular vortex swirl speed multiplier for funnel textures, wind scythes, and ground maelstrom (0.25-2.50, default 1.00)."
      },
      "hitRadius": {
        "type": "number",
        "min": 0.8,
        "max": 6,
        "default": 2.85,
        "meaning": "Base combat damage radius in local scene units (0.80-6.00, default 2.85), synchronized with the ground maelstrom and containsPoint()/getHitbox()."
      },
      "intensity": {
        "type": "number",
        "min": 0.45,
        "max": 1.85,
        "default": 1.18,
        "meaning": "Overall emissive luminance multiplier across the tornado core, wind ribbons, lightning arcs, and ground swirl (0.45-1.85, default 1.18)."
      },
      "inkContrast": {
        "type": "number",
        "min": 0,
        "max": 1.85,
        "default": 1.28,
        "meaning": "Dark obsidian-ink storm fin and shadow trough contrast strength anchoring the stylized silhouette (0.00-1.85, default 1.28)."
      },
      "glowIntensity": {
        "type": "number",
        "min": 0,
        "max": 2,
        "default": 1,
        "meaning": "Calibrated outer cobalt-violet aura halo intensity around the funnel (0.00-2.00, default 1.00); 0 disables aura sprites."
      },
      "colorCore": {
        "type": "color",
        "default": "#f4feff",
        "format": "#RRGGBB",
        "meaning": "Incandescent white-cyan highlight core color along inner vortex slashes, lightning spines, and peak shear crests."
      },
      "colorPrimary": {
        "type": "color",
        "default": "#24ddff",
        "format": "#RRGGBB",
        "meaning": "Primary electric-cyan vortex hue driving the main funnel plasma ribbons, wind scythes, and ground crescent sweeps."
      },
      "colorMid": {
        "type": "color",
        "default": "#1258ff",
        "format": "#RRGGBB",
        "meaning": "Deep cobalt mid-tone vortex body color forming the layered cyclone turbulence between bright crests and dark troughs."
      },
      "colorInk": {
        "type": "color",
        "default": "#060c20",
        "format": "#RRGGBB",
        "meaning": "Abyssal navy-black ink tone for the depth-split storm fins, funnel void bands, fracture cracks, and tumbling obsidian debris."
      },
      "colorAccent": {
        "type": "color",
        "default": "#7c68ff",
        "format": "#RRGGBB",
        "meaning": "Secondary violet-indigo accent color tinting the outer atmospheric aura halos, star motes, and upper storm crown edges."
      },
      "startupDuration": {
        "type": "number",
        "min": 0.15,
        "max": 1.5,
        "default": 0.5,
        "meaning": "Act 1 helical texture-eruption startup duration in seconds (0.15-1.50, default 0.50; zero rubber bounce deformation)."
      },
      "dissolveDuration": {
        "type": "number",
        "min": 0.3,
        "max": 3,
        "default": 1,
        "meaning": "Act 3 rapid dissipation duration in seconds (0.30-3.00, default 1.00)."
      },
      "holdSustain": {
        "type": "boolean",
        "default": false,
        "meaning": "Keep the tornado spinning indefinitely in sustain until fx.release() or fx.stop() is called."
      },
      "pullRadius": {
        "type": "number",
        "min": 1.2,
        "max": 9.5,
        "default": 4.75,
        "meaning": "Outer vortex suction pull radius in local scene units queried by fx.getPullForce() (1.20-9.50, default 4.75)."
      },
      "hitHeight": {
        "type": "number",
        "min": 2.5,
        "max": 14,
        "default": 6.75,
        "meaning": "Vertical funnel column height in local scene units (2.50-14.00, default 6.75)."
      },
      "damageStartDelay": {
        "type": "number",
        "min": 0,
        "max": 1.2,
        "default": 0.22,
        "meaning": "Seconds after cast start when combat damage window opens (0.00-1.20, default 0.22)."
      },
      "damageEndOffset": {
        "type": "number",
        "min": 0,
        "max": 1.5,
        "default": 0.18,
        "meaning": "Seconds past sustain end before the combat damage window closes (0.00-1.50, default 0.18)."
      },
      "hitInterval": {
        "type": "number",
        "min": 0.1,
        "max": 2.5,
        "default": 0.5,
        "meaning": "Repeating combat damage tick interval in seconds driving onHitTick() and pulse ripples (0.10-2.50, default 0.50)."
      },
      "moveSpeed": {
        "type": "number",
        "min": 0,
        "max": 12,
        "default": 0,
        "meaning": "Optional horizontal Boss chase speed toward setTargetPosition() in units/sec (0.00-12.00, default 0.00)."
      },
      "leanResponse": {
        "type": "number",
        "min": 0,
        "max": 2,
        "default": 1,
        "meaning": "Dynamic aerodynamic column lean strength while moving across the arena (0.00-2.00, default 1.00)."
      },
      "frustumCulled": {
        "type": "boolean",
        "default": true,
        "meaning": "Automatic camera frustum culling for off-screen tornadoes in Web games (default true)."
      },
      "quality": {
        "enum": [
          "high",
          "medium",
          "low",
          "auto"
        ],
        "default": "high"
      }
    },
    "sha256": "844eadeb2d806cfe86f54bc4046bdc0f6c0886142b00abd858c78f1f56026a76"
  },
  {
    "id": "grand-flying-slash",
    "name": {
      "zh": "大飛斬",
      "en": "Grand Flying Slash"
    },
    "category": "area",
    "description": {
      "zh": "拔刀閃光揮出巨大藍白月牙劍氣，化成飛鐮斬波向前貫穿炸開爆閃與氣浪，最後化作光瓣與星塵消散。",
      "en": "A flash-draw unleashes a giant blue-white crescent wave that morphs into a flying moon-scythe, pierces with a flash and shockwave, then fades into petals and stardust."
    },
    "schools": [
      "arcane",
      "storm"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "low",
    "methods": [
      "update",
      "reset",
      "recycle",
      "stop",
      "cancel",
      "hit",
      "triggerImpact",
      "triggerHitBurst",
      "spawnHitEffect",
      "clearHitBursts",
      "setOptions",
      "seek",
      "setTime",
      "getHitState",
      "isPointInHitbox",
      "getLightIntensity",
      "setLayerVisibility",
      "setLayerVisible",
      "getLayerNames",
      "prewarm",
      "restoreContext",
      "dispose"
    ],
    "parameters": {
      "size": {
        "min": 0.25,
        "max": 3,
        "default": 1
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "type": "number",
        "min": 0.25,
        "max": 1,
        "default": 1,
        "meaning": "Particle density ratio for splash petals, velocity slivers, directional hit sparks, and finale aura dust (0.25-1.0, default 1.0); hero crescent stays intact."
      },
      "flightMode": {
        "type": "enum",
        "enum": [
          "easeOut",
          "linear"
        ],
        "default": "easeOut",
        "meaning": "Projectile flight velocity curve: \"easeOut\" for snappy anime launch-and-glide deceleration (default) or \"linear\" for constant-velocity gameplay projectiles."
      },
      "slashRadius": {
        "type": "number",
        "min": 2,
        "max": 8,
        "default": 4.15,
        "meaning": "Outer crescent energy wave radius in local scene units (2.0-8.0, default 4.15), synchronized 1-to-1 with isPointInHitbox() and getHitState()."
      },
      "arcAngleDeg": {
        "type": "number",
        "min": 90,
        "max": 240,
        "default": 182,
        "meaning": "Initial draw-slash crescent arc span in degrees (90-240, default 182) before morphing into the sleek 148-degree flying moon-scythe."
      },
      "travelDistance": {
        "type": "number",
        "min": 0,
        "max": 22,
        "default": 9.2,
        "meaning": "Forward flight travel distance in local scene units (0-22, default 9.20); set 0 for a stationary close-range cleave."
      },
      "flightDuration": {
        "type": "number",
        "min": 0.2,
        "max": 1.6,
        "default": 0.55,
        "meaning": "Forward moon-scythe flight duration in seconds at speed 1 (0.20-1.60, default 0.55)."
      },
      "slashTiltDeg": {
        "type": "number",
        "min": -45,
        "max": 45,
        "default": -15,
        "meaning": "Unified roll tilt angle in degrees (-45 to 45, default -15) shared cleanly from draw-slash ignition through flight and dissolution."
      },
      "intensity": {
        "type": "number",
        "min": 0.45,
        "max": 1.85,
        "default": 1.14,
        "meaning": "Overall emissive luminance multiplier across the crescent blade core, swallowtail wake, hit burst, and finale petals (0.45-1.85, default 1.14)."
      },
      "scallopDepth": {
        "type": "number",
        "min": 0.3,
        "max": 1.8,
        "default": 1.06,
        "meaning": "Stylized scalloped energy-wave depth along the crescent blade rim and inner plasma contours (0.30-1.80, default 1.06)."
      },
      "glowIntensity": {
        "type": "number",
        "min": 0,
        "max": 2,
        "default": 1,
        "meaning": "Built-in single-pass calibrated Level-2 analytic glow strength (0.0-2.0, default 1.0); 0 disables the analytic outer glow halos."
      },
      "colorCore": {
        "type": "color",
        "default": "#f8feff",
        "format": "#RRGGBB",
        "meaning": "Incandescent white-hot inner core along the leading razor bevel, iaido ignition star, and piercing cleave flash."
      },
      "colorPrimary": {
        "type": "color",
        "default": "#16ecff",
        "format": "#RRGGBB",
        "meaning": "Primary electric-cyan crescent energy hue driving the sculpted blade body, upper calligraphy arc, and shock arcs."
      },
      "colorMid": {
        "type": "color",
        "default": "#1266ff",
        "format": "#RRGGBB",
        "meaning": "Vibrant mid-tone cobalt energy layer bridging the glowing cyan blade edge and deep swallowtail wake."
      },
      "colorDeep": {
        "type": "color",
        "default": "#122c9e",
        "format": "#RRGGBB",
        "meaning": "Deep sapphire wake trough and billowing impact vapor shade anchoring silhouette depth without dark outlines."
      },
      "colorAccent": {
        "type": "color",
        "default": "#8ef9ff",
        "format": "#RRGGBB",
        "meaning": "Bright luminous highlight tint for the leading wind lip, calligraphy forks, directional hit sparks, and unraveling petals."
      },
      "innerRadiusRatio": {
        "type": "number",
        "min": 0.12,
        "max": 0.55,
        "default": 0.25,
        "meaning": "Inner crescent notch radius ratio during the opening wide draw-slash (0.12-0.55, default 0.25)."
      },
      "chargeDuration": {
        "type": "number",
        "min": 0,
        "max": 0.35,
        "default": 0.09,
        "meaning": "Act 1 left-hip iaido draw anticipation duration in seconds (0-0.35, default 0.09; set 0 for instant cast)."
      },
      "swingDuration": {
        "type": "number",
        "min": 0.06,
        "max": 0.5,
        "default": 0.16,
        "meaning": "Act 2 wide draw-slash sweep duration in seconds (0.06-0.50, default 0.16)."
      },
      "dissipateDuration": {
        "type": "number",
        "min": 0.12,
        "max": 1.2,
        "default": 0.42,
        "meaning": "Act 4 sculptural unraveling dissolution duration into petals and aura dust in seconds (0.12-1.20, default 0.42)."
      },
      "hitWindowStart": {
        "type": "number",
        "min": 0,
        "max": 1.5,
        "default": 0.1,
        "meaning": "Combat damage window open time in seconds (0-1.5, default 0.10) queried by getHitState() and isPointInHitbox()."
      },
      "hitWindowEnd": {
        "type": "number",
        "min": 0.05,
        "max": 3,
        "default": 0.84,
        "meaning": "Combat damage window close time in seconds (0.05-3.0, default 0.84)."
      },
      "slashPitchDeg": {
        "type": "number",
        "min": -30,
        "max": 30,
        "default": 6,
        "meaning": "Vertical pitch tilt angle in degrees (-30 to 30, default 6) of the unified floating slash plane."
      },
      "slashHeight": {
        "type": "number",
        "min": 0.2,
        "max": 6,
        "default": 1.55,
        "meaning": "Floating midair elevation above ground y=0 in local scene units (0.20-6.00, default 1.55)."
      },
      "forwardAxis": {
        "type": "enum",
        "enum": [
          "+z",
          "+x"
        ],
        "default": "+z",
        "meaning": "Local projectile forward axis (\"+z\" default or \"+x\")."
      },
      "pierceMode": {
        "type": "boolean",
        "default": true,
        "meaning": "When true (default), triggerImpact() pierces through enemies while spawning hit bursts; when false, the first impact halts flight."
      },
      "autoImpact": {
        "type": "boolean",
        "default": true,
        "meaning": "Automatically spawns one deterministic mid-flight showcase piercing burst at impactRatio (default true; set false when driving hits exclusively from host game physics)."
      },
      "impactRatio": {
        "type": "number",
        "min": 0.05,
        "max": 0.9,
        "default": 0.3,
        "meaning": "Normalized flight progress ratio (0.05-0.90, default 0.30) for the deterministic showcase piercing hit burst when autoImpact is true."
      },
      "quality": {
        "enum": [
          "high",
          "medium",
          "low",
          "auto"
        ],
        "default": "high"
      }
    },
    "sha256": "706898017213e69c0cafbccac4476e3cd0af0cddeb3ca921259f70c29eab947f"
  },
  {
    "id": "magic-clock-summon",
    "name": {
      "zh": "魔法時鐘召喚",
      "en": "Magic Clock Summon"
    },
    "category": "area",
    "description": {
      "zh": "大鐘的時針倒退十二格。歸零時星雲向內收縮，齒輪四散。時間衝擊波從法陣爆發，擊中陣內敵人。",
      "en": "The hour hand ticks back 12 times. At zero, the nebula spirals inward and the gears fly apart. A shockwave of time bursts from the magic circle and hits enemies inside it."
    },
    "schools": [
      "arcane",
      "light"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "low",
    "methods": [
      "update",
      "reset",
      "stop",
      "dispose",
      "setOptions",
      "seek",
      "setTime",
      "getHitState",
      "containsPoint",
      "setLayerVisible",
      "getLayerNames",
      "prewarm"
    ],
    "parameters": {
      "color": {
        "type": "color",
        "format": "#RRGGBB",
        "default": "#ffbd64",
        "meaning": "Magic circle and clock frame."
      },
      "size": {
        "min": 0.5,
        "max": 2,
        "default": 1,
        "meaning": "Clock size multiplier, independent of the ground circle and hit radius."
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "type": "number",
        "min": 0,
        "max": 1.5,
        "default": 1,
        "meaning": "Decorative stardust density."
      },
      "seed": {
        "type": "integer",
        "min": 1,
        "max": 2147483647,
        "default": 91871,
        "meaning": "Repeatable particle layout."
      },
      "sustainDuration": {
        "type": "number",
        "min": 0.5,
        "max": 30,
        "default": 12,
        "meaning": "Total animation seconds for 12 counterclockwise ticks after assembly. Set to 12 for one tick per animation second. Changing only this value moves the impact time within its limits. An explicit hitTime takes priority and leaves at least one second for assembly."
      },
      "hitTime": {
        "type": "number",
        "min": 2,
        "max": 39,
        "default": 21,
        "meaning": "Impact time in animation seconds. Divide by speed to obtain elapsed game seconds."
      },
      "radius": {
        "type": "number",
        "min": 1,
        "max": 8,
        "default": 3,
        "meaning": "Ground circle and hit radius in local scene units, independent of clock size. The outer shockwave is visual only."
      },
      "orbitSpeed": {
        "type": "number",
        "min": 0,
        "max": 3,
        "default": 1,
        "meaning": "Orbit speed multiplier. Does not change hit timing."
      },
      "glow": {
        "type": "number",
        "min": 0,
        "max": 2,
        "default": 1,
        "meaning": "Soft glow intensity."
      },
      "runeColor": {
        "type": "color",
        "format": "#RRGGBB",
        "default": "#89eaff",
        "meaning": "Clock numerals."
      },
      "nebulaColor": {
        "type": "color",
        "format": "#RRGGBB",
        "default": "#8c60ff",
        "meaning": "Nebula inside the dial."
      }
    },
    "sha256": "c61a5de05b95a476d127788a439de21ba66463c13f6172414fb27461bed158bf"
  },
  {
    "id": "ice-sword-summon",
    "name": {
      "zh": "冰劍召喚",
      "en": "Ice Sword Summon"
    },
    "category": "area",
    "description": {
      "zh": "冰劍斜刺入地，冰刺從劍尖向外一圈圈爆出。最後整座冰陣炸開，大塊碎冰四射。適合範圍攻擊。",
      "en": "An ice sword strikes the ground at an angle. Rings of ice spikes erupt outward from the tip. A final blast sends great chunks of ice flying. Use it for area attacks."
    },
    "schools": [
      "ice",
      "arcane"
    ],
    "type": "scene-object",
    "playback": "single-shot",
    "level": "medium",
    "methods": [
      "update",
      "reset",
      "dispose",
      "setOptions",
      "seek",
      "setTime",
      "prewarm"
    ],
    "parameters": {
      "size": {
        "min": 0.5,
        "max": 1.5,
        "default": 1,
        "meaning": "Scale of the sword, ground circle and hit radius."
      },
      "speed": {
        "min": 0.25,
        "max": 2,
        "default": 1
      },
      "density": {
        "type": "number",
        "min": 0.25,
        "max": 1.5,
        "default": 1,
        "meaning": "Density of ice and snow particles."
      },
      "seed": {
        "type": "integer",
        "min": 1,
        "max": 2147483647,
        "default": 170127,
        "meaning": "Repeatable particle layout."
      },
      "impactTime": {
        "type": "number",
        "min": 0.55,
        "max": 3,
        "default": 1,
        "meaning": "Animation time when the blade hits the ground. Divide by speed for game seconds."
      },
      "radius": {
        "type": "number",
        "min": 1.5,
        "max": 5,
        "default": 3,
        "meaning": "Ground hit radius before scaling. Multiply by size for the effective radius."
      },
      "spikeSize": {
        "type": "number",
        "min": 0.5,
        "max": 3,
        "default": 2,
        "meaning": "Size multiplier for each ice spike. The positions of the rings stay fixed."
      },
      "blastRadius": {
        "type": "number",
        "min": 2,
        "max": 8,
        "default": 4.8,
        "meaning": "Visual radius of the ice rings and both explosions before scaling. Damage radius stays fixed."
      },
      "holdTime": {
        "type": "number",
        "min": 0.5,
        "max": 8,
        "default": 5,
        "meaning": "Animation seconds between landing and the final blast. Only the landing triggers a hit."
      },
      "tilt": {
        "type": "number",
        "min": -30,
        "max": 30,
        "default": 15,
        "meaning": "Blade tilt in degrees from vertical."
      },
      "glow": {
        "type": "number",
        "min": 0,
        "max": 1.8,
        "default": 1,
        "meaning": "Soft glow intensity."
      },
      "iceColor": {
        "type": "color",
        "format": "#RRGGBB",
        "default": "#52ceff",
        "meaning": "Main ice color."
      },
      "coreColor": {
        "type": "color",
        "format": "#RRGGBB",
        "default": "#e1fcff",
        "meaning": "Light at the core of the blade."
      },
      "deepColor": {
        "type": "color",
        "format": "#RRGGBB",
        "default": "#164382",
        "meaning": "Deep ice color."
      }
    },
    "sha256": "7adc9667ce4d08aceb4f95bdf7225b50ffa2d23aa72159f2759a4384d7bdb531"
  }
];
export {loaders} from './loaders.mjs';
