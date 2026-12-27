# Work homepage

## Snow

The appearance gear has separate **Snow** and **Fireworks** checkboxes. Both can
run together. Snow includes snowfall, wind direction/strength, accumulation,
and a button to clear settled snow. Hover near the snow on a panel or dock icon
to brush up a wisp. Settings save in this browser. See
[shared/README.md](../shared/README.md) for the renderer and saved-setting details.

## Greetings

`data/greetings.json` contains 100 short, snarky starter greetings. Each is at
most 12 words and 90 characters. `js/greetings.js` displays them in shuffled
order, remembers the remaining greetings in the browser, and avoids an immediate
repeat when the shuffle restarts.

The display checks `/api/greetings` for a refreshed batch. If that service is
unavailable or not yet deployed, the bundled JSON, previously saved greetings,
and a small built-in fallback keep the greeting working. A newer saved batch
is retained when the service is unavailable. Browser storage being blocked
does not prevent display.

The generation service and its configuration are maintained privately, outside
this repository. Only public greeting text and display code belong here.

To preview, serve `work/` with `python3 -m http.server 8000`; the greeting works
without the private service. In production, `/api/greetings` is handled by a
separate Cloudflare Worker on work.sndjy.us. The Worker returns saved greetings
while refreshing stale data in the background. Visitors cannot force a refill.
