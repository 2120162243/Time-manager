module.exports = function requireAuth(req, res, next) {
    // 模拟从请求头中获取 Token（真实开发中常为 Authorization: Bearer <token>）
    const token = req.headers['authorization'];
    
    // 如果 Token 匹配，则放行
    if (token === 'secret-token-123') {
        next(); 
    } else {
        // 如果未提供或错误，直接拦截并返回 401 状态码
        res.status(401).json({ error: "401 Unauthorized: 抱歉，您没有访问/修改该资源的权限" });
    }
};