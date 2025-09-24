const { createProxyMiddleware } = require("http-proxy-middleware");
module.exports = function(app) {
    app.use(
        "/api",
        createProxyMiddleware({
            target: "sddec25-10.ece.iastate.edu:8080",
            changeOrigin: true,
            ws: true,
        })
    );
};