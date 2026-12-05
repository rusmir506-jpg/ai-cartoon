"""Единые «якоря» стиля и внешности. Источник правды для ВСЕХ промптов сериала.
Не перефразировать. Изменения — только после утверждения в bible/03-visual-bible.md."""

STYLE = ("2D hand-drawn animation still, expressive clean line art with subtle pencil texture, "
         "dark brown lines, flat cel shading with one shadow tone, soft glow effects, painterly "
         "gouache-and-watercolor background with paper texture, muted blue-grey rainy autumn night "
         "city palette, cinematic composition, 16:9")

STYLE_STERILE = ("2D animation still, perfectly clean vector line art with no texture, flat colors, "
                 "almost no shadows, infinite white and cream minimalist space, strict central symmetry, "
                 "sterile soft shadowless light, eerie calm, cinematic composition, 16:9")

STYLE_FLASHBACK = ("2D hand-drawn animation still, soft pencil texture, warm hazy diffused glow, "
                   "faded edges like an old memory, rainy night, 16:9")

NEG = ("photorealistic, 3D render, CGI, anime style, chibi, extra fingers, deformed hands, "
       "text artifacts, watermark, logo, oversaturated background, black outlines, "
       "inconsistent costume, different hairstyle")

CHARS = {
    "TIKHON": ("TIKHON, a large broad-shouldered slightly stooped man around 55, thick grey horseshoe "
               "mustache, bushy grey eyebrows, kind tired light-brown eyes with laugh lines, short grey "
               "hair under an ochre flat cap, 1970s ochre bus driver jacket with brown collar, small tin "
               "badge \"N-7\" on left chest, chocolate-brown turtleneck sweater, dark brown trousers, worn "
               "boots, pocket watch chain from right pocket, soft warm amber glow around his silhouette"),
    "TIKHON_S1": "fading stage 1: the edges of his cap and shoulders are slightly desaturated and paler than the rest",
    "PING": ("PING, a slim lanky young man appearing 20, smooth glossy skin, platinum white hair styled in "
             "one smooth swept wave with glowing electric-blue tips, large bright glowing electric-blue eyes, "
             "white oversized hoodie with softly glowing blue seams, round red notification badge with a "
             "number on left chest, light grey joggers, seamless white sneakers, crisp electric-blue glow"),
    "LYOVA": ("LYOVA, a tall lanky 16-year-old boy with slouched posture, messy dark-chestnut hair with bangs "
              "falling over his eyes, grey-green eyes with tired shadows, thin white scar above his left "
              "eyebrow, dark green parka, grey t-shirt, black jeans, worn white sneakers, large black "
              "over-ear headphones, messenger bag on right shoulder"),
    "LADA_BACK": ("LADA seen only from behind, an elegant slim woman, sleek chin-length pale-gold bob with no "
                  "stray hair, seamless cream-white suit with no buttons or seams, soft even pearl-white glow, "
                  "casts no shadow, face never visible"),
    "KOSTYA": ("KOSTYA, a bored 25-year-old human bus driver, short buzzed hair, light stubble, wireless "
               "earbuds, dark blue uniform fleece, energy drink can"),
    "MARINA": ("MARINA, a tired 28-year-old woman, auburn hair in a low ponytail, beige office trench coat, "
               "holding a smartphone close to her face"),
    "GRANDMA": ("an elderly woman in a knitted grey hat and brown coat, holding a plastic pet carrier "
                "with a fluffy ginger cat inside"),
    "CAT": "a fluffy ginger cat with half-closed bored green eyes",
    "STUDENT": "a sleeping male student in a hoodie with a backpack on his knees",
}

LOCS = {
    "BUS": ("interior of an old 1980s city bus at night, worn red-brown seats, yellowed plastic, chrome "
            "handrails, cold white ceiling lamps, fogged windows with raindrops, wet rubber floor"),
    "CITY": ("huge dark rainy city at night, soviet-era panel apartment blocks, wet asphalt avenue with long "
             "reflections, pale olive old streetlights and cold white LED lights"),
    "KITCHEN": ("small dark apartment kitchen at night, lit only by the open fridge glow and a streetlight "
                "through the window, fridge covered with magnets and notes"),
    "STOP": ("small city bus stop with a metal and plastic shelter at night in the rain, stop sign "
             "\"Topolinaya\", puddles, panel buildings behind"),
    "DEPOT": ("abandoned rusty bus depot hangar at night, last stop of the route, puddles, a single "
              "streetlight, inside the hangar an old ochre bus with warm glowing windows and a garland "
              "of used paper tickets"),
    "OFFICE": ("infinite white minimalist office at the top floor of a glass tower, a single huge white "
               "window, a perfectly empty white table, no doors, no objects, no shadows"),
    "LENTA": ("infinite bright white digital void with flowing streams of tiny images, message bubbles and "
              "\"...\" typing indicators, motion graphics"),
}
