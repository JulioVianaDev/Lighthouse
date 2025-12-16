module.exports = function (context, options) {
  return {
    name: 'webpack-proxy-plugin',
    configureWebpack(config, isServer, utils) {
      // Only configure proxy for client-side (browser) builds
      if (!isServer) {
        // Use environment variable for backend URL, fallback to localhost for local development
        const backendUrl = process.env.BACKEND_URL || 'http://localhost:8080';
        
        return {
          mergeStrategy: { 'devServer.proxy': 'replace' },
          devServer: {
            proxy: [
              {
                context: ['/v1'],
                target: backendUrl,
                changeOrigin: true,
                secure: false,
                logLevel: 'debug',
                // Keep /v1 in the path when proxying
                // Request to /v1/promotions will be proxied to http://backend:8080/v1/promotions (in Docker)
                // or http://localhost:8080/v1/promotions (in local dev)
              },
            ],
          },
        };
      }
      return {};
    },
  };
};
