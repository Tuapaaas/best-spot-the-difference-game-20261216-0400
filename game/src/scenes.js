// scenes.js — the six conservatory rooms: every painted object, and the
// differences hidden between the left (original) and right (altered) panel.
// Coordinates live in panel space: 560 wide, 500 tall, origin top-left.
// A difference names the object it mutates; render.js paints both panels
// from the same object list, so an unfound difference is hidden by design.

export const PANEL_W = 560;
export const PANEL_H = 500;

// Small constructors keep the scene tables readable.
const gear = (id, x, y, s, c, teeth = 9) => ({ id, k: "gear", x, y, s, c, n: teeth, rot: (x * 7 + y) % 40 });
const plant = (id, x, y, s, c, c2) => ({ id, k: "plant", x, y, s, c, c2 });
const flower = (id, x, y, s, c, petals = 6) => ({ id, k: "flower", x, y, s, c, n: petals });
const pot = (id, x, y, s, c) => ({ id, k: "pot", x, y, s, c });
const bird = (id, x, y, s, c, flip = 1) => ({ id, k: "bird", x, y, s, c, flip });
const butterfly = (id, x, y, s, c, flip = 1) => ({ id, k: "butterfly", x, y, s, c, flip });
const bottle = (id, x, y, s, c) => ({ id, k: "bottle", x, y, s, c });
const mushroom = (id, x, y, s, c) => ({ id, k: "mushroom", x, y, s, c });
const clock = (id, x, y, s, hour, minute) => ({ id, k: "clock", x, y, s, c: "#e8dcc0", n: hour, m: minute });
const key = (id, x, y, s, rot = 0) => ({ id, k: "key", x, y, s, c: "#d9a441", rot });
const snail = (id, x, y, s, c, flip = 1) => ({ id, k: "snail", x, y, s, c, flip });
const bee = (id, x, y, s, flip = 1) => ({ id, k: "bee", x, y, s, c: "#f2c14e", flip });
const can = (id, x, y, s, c, flip = 1) => ({ id, k: "can", x, y, s, c, flip });
const book = (id, x, y, s, c, rot = 0) => ({ id, k: "book", x, y, s, c, rot });
const star = (id, x, y, s, c = "#ffe9a8") => ({ id, k: "star", x, y, s, c });
const teapot = (id, x, y, s, c, flip = 1) => ({ id, k: "teapot", x, y, s, c, flip });
const sprout = (id, x, y, s, c = "#7fc46a") => ({ id, k: "sprout", x, y, s, c });

// Difference constructors. `at` is where the player clicks; `mut` is what
// changes on the right-hand panel.
const recolor = (id, x, y, r, label, c) => ({ x, y, r, label, mut: { type: "recolor", id, c } });
const vanish = (id, x, y, r, label) => ({ x, y, r, label, mut: { type: "remove", id } });
const appear = (obj, r, label) => ({ x: obj.x, y: obj.y, r, label, mut: { type: "add", obj } });
const resize = (id, x, y, r, label, f) => ({ x, y, r, label, mut: { type: "grow", id, f } });
const turn = (id, x, y, r, label, da) => ({ x, y, r, label, mut: { type: "turn", id, da } });
const mirror = (id, x, y, r, label) => ({ x, y, r, label, mut: { type: "flip", id } });
const recount = (id, x, y, r, label, n) => ({ x, y, r, label, mut: { type: "count", id, n } });
const retime = (id, x, y, r, label, hour, minute) => ({ x, y, r, label, mut: { type: "retime", id, hour, minute } });

export const SCENES = [
  {
    name: "Dawn Greenhouse",
    subtitle: "Scene 1 · warm-up among the seedlings",
    seconds: 150, hints: 3, seed: 1103,
    sky: ["#f7d9a0", "#f2b880", "#c97e5a"], glass: "rgba(255,244,214,0.35)",
    floor: "#7a4a33", floorLine: "#5f3826", wall: "#e9c493",
    objects: [
      gear("g1", 78, 84, 46, "#b07a3f", 10), gear("g2", 492, 70, 38, "#8a5a2e", 8),
      gear("g3", 452, 150, 26, "#c98d4b", 9), clock("clk", 282, 92, 44, 7, 5),
      bird("b1", 168, 120, 30, "#4e8fa8"), bird("b2", 392, 108, 24, "#c95d4e", -1),
      butterfly("bf1", 120, 210, 22, "#e58bb1"), butterfly("bf2", 462, 236, 19, "#7a6fd0", -1),
      plant("p1", 70, 392, 74, "#3e7d4e", "#57a05e"), plant("p2", 196, 404, 62, "#2f6b45", "#4c9455"),
      plant("p3", 356, 398, 70, "#3e7d4e", "#6cb26a"), plant("p4", 492, 402, 58, "#356f42", "#57a05e"),
      pot("pot1", 70, 452, 40, "#b5563c"), pot("pot2", 196, 456, 34, "#c96a45"),
      pot("pot3", 356, 454, 38, "#a84e38"), pot("pot4", 492, 456, 32, "#b5563c"),
      flower("f1", 128, 330, 20, "#e58bb1", 6), flower("f2", 262, 344, 17, "#f2c14e", 7),
      flower("f3", 420, 332, 19, "#d96a5a", 6), flower("f4", 312, 300, 14, "#a678d8", 5),
      mushroom("m1", 238, 452, 22, "#c94f42"), mushroom("m2", 448, 458, 17, "#d97b4a"),
      snail("sn1", 150, 466, 22, "#d98a4a"), bee("bee1", 330, 196, 17),
      bottle("bt1", 96, 268, 30, "#5e9e8f"), bottle("bt2", 512, 300, 26, "#7a6fd0"),
      key("k1", 282, 210, 26, 24), can("can1", 262, 452, 36, "#5e8fa8"),
      teapot("tp1", 196, 336, 30, "#3e7d6b"), book("bk1", 468, 338, 27, "#7a4a6e", -5),
      flower("f5", 336, 252, 15, "#e58bb1", 6), butterfly("bf3", 218, 262, 16, "#d98a2e"),
      bottle("bt3", 140, 262, 24, "#c95d4e"), gear("g4", 282, 300, 22, "#a8723a", 8),
      sprout("sp1", 170, 452, 18), sprout("sp2", 404, 460, 15),
      star("st1", 210, 62, 11), star("st2", 356, 52, 9),
    ],
    differences: [
      recolor("b1", 168, 120, 34, "the blue bird turned teal", "#3fae9c"),
      vanish("bf2", 462, 236, 26, "a violet butterfly flew away"),
      recount("f1", 128, 330, 26, "the pink bloom lost a petal", 5),
      recolor("pot3", 356, 454, 34, "a terracotta pot turned plum", "#7a4a6e"),
      retime("clk", 282, 92, 40, "the clock jumped to eight", 8, 5),
      appear(flower("fx", 84, 300, 15, "#f2e14e", 6), 24, "a yellow bloom appeared"),
      mirror("sn1", 150, 466, 28, "the snail turned around"),
      vanish("st2", 356, 52, 20, "a morning star faded out"),
    ],
  },
  {
    name: "The Gear Gallery",
    subtitle: "Scene 2 · brass, steam and potted ferns",
    seconds: 140, hints: 3, seed: 2207,
    sky: ["#b8d4d8", "#7fa8b4", "#4e7484"], glass: "rgba(230,246,248,0.32)",
    floor: "#4c4238", floorLine: "#382f27", wall: "#9db8ba",
    objects: [
      gear("g1", 96, 110, 62, "#b07a3f", 11), gear("g2", 210, 74, 40, "#8a5a2e", 9),
      gear("g3", 356, 96, 54, "#c98d4b", 10), gear("g4", 478, 150, 44, "#9c6a35", 9),
      gear("g5", 282, 196, 30, "#7a5228", 8), gear("g6", 120, 238, 28, "#c98d4b", 8),
      clock("clk", 468, 64, 36, 4, 40), key("k1", 70, 330, 30, -18),
      key("k2", 500, 300, 24, 40), bird("b1", 282, 120, 26, "#5e7fa8"),
      plant("p1", 84, 404, 66, "#2f6b45", "#4c9455"), plant("p2", 470, 410, 60, "#356f42", "#57a05e"),
      plant("p3", 282, 420, 52, "#3e7d4e", "#6cb26a"),
      pot("pot1", 84, 456, 36, "#8a5a3c"), pot("pot2", 470, 458, 34, "#96633f"),
      pot("pot3", 282, 462, 30, "#7a4e33"),
      bottle("bt1", 176, 330, 34, "#4e8f7a"), bottle("bt2", 212, 344, 26, "#b5563c"),
      bottle("bt3", 392, 336, 30, "#5e7fa8"), teapot("tp1", 336, 356, 34, "#a84e38"),
      book("bk1", 150, 448, 30, "#7a4a6e", -6), book("bk2", 184, 452, 26, "#3e6b7d", 4),
      flower("f1", 238, 300, 16, "#e58bb1", 6), flower("f2", 428, 262, 15, "#f2c14e", 6),
      butterfly("bf1", 180, 190, 20, "#d97b4a"), bee("bee1", 404, 200, 16, -1),
      mushroom("m1", 520, 452, 20, "#c94f42"), snail("sn1", 356, 466, 20, "#8fae5e", -1),
      sprout("sp1", 130, 462, 16), sprout("sp2", 430, 464, 14),
    ],
    differences: [
      recount("g1", 96, 110, 56, "the big gear lost two teeth", 9),
      recolor("bt1", 176, 330, 32, "the green bottle turned amber", "#d98a2e"),
      vanish("k2", 500, 300, 28, "a brass key went missing"),
      mirror("b1", 282, 120, 32, "the gallery bird faces the other way",),
      resize("tp1", 336, 356, 36, "the teapot grew a size", 1.35),
      recolor("bk1", 150, 448, 32, "a plum book turned forest green", "#2f6b45"),
      appear(bee("beex", 96, 180, 15, -1), 24, "a second bee clocked in"),
      turn("k1", 70, 330, 32, "the hanging key swung round", 70),
      vanish("sp2", 430, 464, 22, "a sprout was potted elsewhere"),
    ],
  },
  {
    name: "Orchid Arcade",
    subtitle: "Scene 3 · petals, perfume bottles, one smug cat-sized snail",
    seconds: 130, hints: 3, seed: 3311,
    sky: ["#e8c8e0", "#c898c4", "#8a5e94"], glass: "rgba(252,238,250,0.34)",
    floor: "#5e4258", floorLine: "#472f43", wall: "#c9a3c4",
    objects: [
      gear("g1", 500, 84, 40, "#9c6a8a", 9), gear("g2", 64, 96, 34, "#7a4a6e", 8),
      clock("clk", 282, 84, 40, 11, 15),
      flower("f1", 110, 200, 30, "#e58bb1", 7), flower("f2", 196, 150, 24, "#f2e6f0", 6),
      flower("f3", 372, 158, 26, "#d96a9a", 7), flower("f4", 462, 214, 28, "#a678d8", 6),
      flower("f5", 282, 226, 20, "#f2c14e", 8), flower("f6", 150, 300, 20, "#d96a5a", 6),
      flower("f7", 420, 306, 19, "#e58bb1", 6),
      plant("p1", 96, 400, 70, "#2f6b45", "#57a05e"), plant("p2", 282, 412, 60, "#356f42", "#4c9455"),
      plant("p3", 468, 402, 68, "#3e7d4e", "#6cb26a"),
      pot("pot1", 96, 456, 38, "#7a4a6e"), pot("pot2", 282, 460, 34, "#96633f"),
      pot("pot3", 468, 456, 36, "#8a5a7d"),
      butterfly("bf1", 238, 96, 21, "#7a6fd0"), butterfly("bf2", 340, 110, 18, "#e58bb1", -1),
      butterfly("bf3", 96, 300, 17, "#4e8fa8"),
      bird("b1", 168, 250, 24, "#c95d8a"), bird("b2", 404, 248, 22, "#5e7fa8", -1),
      bottle("bt1", 196, 380, 32, "#c95d8a"), bottle("bt2", 366, 384, 28, "#5e9e8f"),
      bottle("bt3", 512, 372, 24, "#d98a2e"),
      mushroom("m1", 170, 458, 20, "#a678d8"), mushroom("m2", 398, 462, 16, "#c94f42"),
      snail("sn1", 330, 468, 24, "#d98a4a"), bee("bee1", 282, 300, 16),
      key("k1", 60, 200, 24, 30), can("can1", 222, 458, 34, "#7a6fd0"),
      sprout("sp1", 140, 464, 15), sprout("sp2", 442, 466, 14),
    ],
    differences: [
      recount("f1", 110, 200, 36, "the big orchid grew a petal", 8),
      recolor("f4", 462, 214, 34, "a violet orchid turned coral", "#e07a5a"),
      vanish("bf3", 96, 300, 24, "the blue butterfly left"),
      retime("clk", 282, 84, 38, "the arcade clock slipped", 11, 45),
      mirror("b2", 404, 248, 30, "a bird swapped perches in its mind"),
      resize("m1", 170, 458, 28, "a mushroom had a growth spurt", 1.4),
      recolor("bt2", 366, 384, 30, "the teal perfume turned rose", "#c95d8a"),
      appear(star("stx", 356, 60, 12), 22, "a star peeked through the glass"),
      vanish("sp1", 140, 464, 22, "a sprout vanished into the soil"),
    ],
  },
  {
    name: "Observatory Dome",
    subtitle: "Scene 4 · star charts and clockwork telescopes",
    seconds: 125, hints: 2, seed: 4417,
    sky: ["#2c3a6e", "#1e2a52", "#141c38"], glass: "rgba(200,216,255,0.20)",
    floor: "#33354e", floorLine: "#23253a", wall: "#46507a",
    objects: [
      star("st1", 80, 70, 13), star("st2", 180, 46, 10), star("st3", 300, 64, 12),
      star("st4", 420, 44, 9), star("st5", 506, 84, 12), star("st6", 238, 120, 8),
      star("st7", 368, 128, 9), star("st8", 130, 150, 8),
      gear("g1", 92, 252, 48, "#8a6a9c", 10), gear("g2", 478, 246, 42, "#6e5a8a", 9),
      gear("g3", 282, 150, 30, "#9c7ab0", 8), clock("clk", 282, 262, 46, 9, 50),
      bird("b1", 176, 210, 24, "#8fa8d8"), bird("b2", 396, 206, 22, "#c9a3d8", -1),
      plant("p1", 84, 406, 62, "#2a5a44", "#3e7d5e"), plant("p2", 476, 410, 58, "#2f6b4a", "#478a62"),
      plant("p3", 282, 424, 48, "#2a5a44", "#3e7d5e"),
      pot("pot1", 84, 458, 34, "#5e4a7d"), pot("pot2", 476, 460, 32, "#6e5a8a"),
      pot("pot3", 282, 466, 28, "#54426e"),
      bottle("bt1", 168, 356, 30, "#4e6fa8"), bottle("bt2", 398, 360, 28, "#7a4a8a"),
      book("bk1", 196, 448, 30, "#3e4a7d", -5), book("bk2", 362, 450, 27, "#7d3e5e", 6),
      flower("f1", 140, 320, 17, "#a678d8", 6), flower("f2", 428, 316, 16, "#e58bb1", 6),
      mushroom("m1", 226, 460, 18, "#7a6fd0"), key("k1", 500, 340, 24, -30),
      key("k2", 64, 340, 22, 15), snail("sn1", 330, 470, 20, "#8fa8d8", -1),
      butterfly("bf1", 282, 340, 18, "#c9d8ff"), sprout("sp1", 130, 466, 14),
    ],
    differences: [
      vanish("st3", 300, 64, 22, "a bright star blinked out"),
      recolor("st5", 506, 84, 22, "a star turned rose-gold", "#ffb0a0"),
      recount("g1", 92, 252, 50, "the dome gear shed a tooth", 9),
      retime("clk", 282, 262, 44, "midnight crept closer", 10, 50),
      mirror("b1", 176, 210, 30, "the night bird turned west"),
      vanish("k2", 64, 340, 26, "a small key is gone"),
      recolor("bk2", 362, 450, 30, "a magenta chart book turned teal", "#2e7d7d"),
      appear(bee("beex", 452, 160, 15), 24, "a moth-bee came to stargaze"),
      resize("f1", 140, 320, 26, "a moonflower opened wider", 1.45),
      vanish("sp1", 130, 466, 20, "a sprout ducked underground"),
    ],
  },
  {
    name: "The Potting Shed",
    subtitle: "Scene 5 · tools, teapots and very organised clutter",
    seconds: 120, hints: 2, seed: 5521,
    sky: ["#d8e0c0", "#a8bc8a", "#6e8a5a"], glass: "rgba(248,252,230,0.30)",
    floor: "#6e5138", floorLine: "#543d2a", wall: "#b0a888",
    objects: [
      gear("g1", 70, 80, 36, "#8a6a42", 9), gear("g2", 500, 76, 32, "#7a5a36", 8),
      clock("clk", 282, 80, 38, 3, 20),
      can("can1", 110, 220, 40, "#b5563c"), can("can2", 452, 224, 36, "#5e8fa8", -1),
      teapot("tp1", 196, 250, 34, "#3e7d6b"), teapot("tp2", 372, 246, 30, "#c96a45", -1),
      bottle("bt1", 282, 210, 32, "#7a9e4e"), bottle("bt2", 84, 330, 28, "#b07a3f"),
      bottle("bt3", 484, 332, 28, "#5e7fa8"), bottle("bt4", 330, 320, 24, "#c95d4e"),
      plant("p1", 90, 404, 64, "#2f6b45", "#57a05e"), plant("p2", 282, 414, 56, "#356f42", "#4c9455"),
      plant("p3", 470, 406, 62, "#3e7d4e", "#6cb26a"),
      pot("pot1", 90, 458, 36, "#b5563c"), pot("pot2", 282, 462, 32, "#a84e38"),
      pot("pot3", 470, 458, 34, "#c96a45"), pot("pot4", 186, 462, 26, "#96633f"),
      pot("pot5", 382, 464, 24, "#8a5a3c"),
      flower("f1", 160, 330, 18, "#f2c14e", 7), flower("f2", 420, 326, 17, "#e58bb1", 6),
      flower("f3", 240, 300, 14, "#d96a5a", 6),
      bird("b1", 170, 130, 24, "#7a9e4e"), bird("b2", 398, 126, 22, "#b5563c", -1),
      butterfly("bf1", 282, 150, 18, "#d98a2e"), bee("bee1", 130, 160, 15),
      mushroom("m1", 226, 458, 19, "#c94f42"), mushroom("m2", 428, 460, 15, "#d97b4a"),
      snail("sn1", 140, 470, 21, "#a8bc5e"), key("k1", 500, 170, 22, 55),
      book("bk1", 60, 452, 26, "#3e6b4e", 8), sprout("sp1", 330, 468, 14),
      sprout("sp2", 196, 420, 13),
    ],
    differences: [
      recolor("can1", 110, 220, 42, "the red watering can turned blue", "#4e7fa8"),
      mirror("tp2", 372, 246, 36, "a teapot pours the other way"),
      vanish("bt4", 330, 320, 28, "a small red bottle is missing"),
      recount("f1", 160, 330, 26, "a marigold dropped two petals", 5),
      retime("clk", 282, 80, 38, "tea time moved an hour", 4, 20),
      appear(mushroom("mx", 512, 452, 17, "#7a6fd0"), 26, "a violet mushroom popped up"),
      recolor("b2", 398, 126, 28, "the rusty bird turned gold", "#d9a441"),
      turn("k1", 500, 170, 28, "the shed key swung flat", -55),
      vanish("sp2", 196, 420, 20, "a sprout was transplanted"),
      resize("pot5", 382, 464, 28, "a small pot shrank further", 0.72),
    ],
  },
  {
    name: "Midnight Bloom",
    subtitle: "Scene 6 · the conservatory after dark — hardest hunt",
    seconds: 115, hints: 2, seed: 6637,
    sky: ["#1e2a3a", "#16222e", "#0e1822"], glass: "rgba(180,220,230,0.16)",
    floor: "#26333a", floorLine: "#1a242a", wall: "#33454e",
    objects: [
      star("st1", 70, 60, 11), star("st2", 170, 40, 8), star("st3", 280, 56, 10),
      star("st4", 396, 38, 8), star("st5", 500, 66, 11), star("st6", 226, 104, 7),
      star("st7", 348, 108, 8), star("st8", 110, 128, 7), star("st9", 462, 140, 7),
      gear("g1", 84, 220, 44, "#5e7d8a", 10), gear("g2", 484, 216, 40, "#4e6b78", 9),
      gear("g3", 282, 140, 28, "#6e8a96", 8), clock("clk", 282, 238, 42, 12, 0),
      flower("f1", 130, 300, 24, "#c9e8f0", 7), flower("f2", 432, 296, 23, "#e8c9e0", 7),
      flower("f3", 282, 330, 19, "#ffe9a8", 8), flower("f4", 196, 210, 16, "#a8d8c9", 6),
      flower("f5", 374, 206, 15, "#d8b8e8", 6),
      plant("p1", 82, 404, 66, "#1f4a3a", "#2f6b4e"), plant("p2", 478, 406, 62, "#24503e", "#35755a"),
      plant("p3", 282, 420, 52, "#1f4a3a", "#2f6b4e"),
      pot("pot1", 82, 458, 36, "#3e5a66"), pot("pot2", 478, 460, 34, "#46626e"),
      pot("pot3", 282, 464, 30, "#38525e"),
      bird("b1", 168, 160, 23, "#7fa8c9"), bird("b2", 404, 156, 21, "#b8a8d8", -1),
      butterfly("bf1", 226, 270, 18, "#a8e0e8"), butterfly("bf2", 344, 266, 16, "#e8b8d8", -1),
      bottle("bt1", 150, 390, 28, "#3e7d8a"), bottle("bt2", 416, 392, 26, "#5e4a8a"),
      mushroom("m1", 206, 460, 19, "#5ec9c0"), mushroom("m2", 368, 462, 15, "#8a7fd8"),
      snail("sn1", 140, 470, 20, "#7fc9b8"), key("k1", 64, 320, 22, -20),
      key("k2", 502, 316, 20, 35), bee("bee1", 282, 180, 14),
      sprout("sp1", 330, 468, 13), sprout("sp2", 226, 466, 12),
    ],
    differences: [
      vanish("st3", 280, 56, 20, "the brightest star went out"),
      recount("f1", 130, 300, 32, "a moonbloom lost a petal", 6),
      recolor("f2", 432, 296, 32, "a pale bloom blushed deeper", "#d87ab0"),
      retime("clk", 282, 238, 42, "midnight became one o'clock", 1, 0),
      mirror("bf1", 226, 270, 26, "a moth turned toward the glass"),
      vanish("k2", 502, 316, 26, "the east key is gone"),
      recolor("m1", 206, 460, 26, "a glowing mushroom dimmed to violet", "#7a6fd0"),
      appear(star("stx", 430, 96, 9), 20, "a new star pricked the dome"),
      resize("g3", 282, 140, 34, "the small gear shrank", 0.78),
      vanish("sp2", 226, 466, 18, "a sprout slept in"),
    ],
  },
];

// Apply one scene's differences to a copy of its objects: the right panel.
export function alteredObjects(scene) {
  const list = scene.objects.map((o) => ({ ...o }));
  for (const diff of scene.differences) {
    const mut = diff.mut;
    if (mut.type === "add") { list.push({ ...mut.obj }); continue; }
    const target = list.find((o) => o.id === mut.id);
    if (!target) continue;
    if (mut.type === "remove") list.splice(list.indexOf(target), 1);
    else if (mut.type === "recolor") target.c = mut.c;
    else if (mut.type === "grow") target.s = Math.round(target.s * mut.f);
    else if (mut.type === "turn") target.rot = (target.rot || 0) + mut.da;
    else if (mut.type === "flip") target.flip = -(target.flip || 1);
    else if (mut.type === "count") target.n = mut.n;
    else if (mut.type === "retime") { target.n = mut.hour; target.m = mut.minute; }
  }
  return list;
}
