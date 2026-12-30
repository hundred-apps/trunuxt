let configured = false;

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook("request", async (event) => {
    if (configured) return;
    const path = event.path || "";
    if (!path.startsWith("/_ipx")) return;

    configured = true;
    try {
      const mod = await import("sharp");
      const sharp = mod.default ?? mod;
      if (typeof sharp?.cache === "function") sharp.cache(false);
      if (typeof sharp?.concurrency === "function") sharp.concurrency(1);
    } catch {
      // sharp not available in this environment
    }
  });
});
