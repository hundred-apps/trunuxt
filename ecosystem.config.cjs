module.exports = {
  apps: [
    {
      name: "trumecs_nuxt_8005",
      script: ".output/server/index.mjs",
      exec_mode: "fork",
      instances: 1,
      watch: false,
      max_memory_restart: "300M",
      node_args: "--max-old-space-size=256",
      env: {
        NODE_ENV: "production",
        HOST: "0.0.0.0",
        PORT: 8005,
        NITRO_HOST: "0.0.0.0",
        NITRO_PORT: 8005,
        MALLOC_ARENA_MAX: "2",
        UV_THREADPOOL_SIZE: "2",
      },
    },
  ],
};
