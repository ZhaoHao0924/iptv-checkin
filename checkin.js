import axios from 'axios';
import { send163Email } from './mailUtils.js';
import { printBlue, printRed } from './colorOut.js';
import https from 'https';

class FingerprintGenerator {
    constructor() {
        this.browserProfiles = {
            windows_chrome: {
                userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
                acceptLanguage: 'zh-CN,zh;q=0.9,en;q=0.8',
                acceptEncoding: 'gzip, deflate, br',
                secChUa: '"Not_A Brand";v="8", "Chromium";v="120", "Google Chrome";v="120"',
                secChUaMobile: '?0',
                secChUaPlatform: '"Windows"',
                secFetchSite: 'same-origin',
                secFetchMode: 'navigate',
                secFetchUser: '?1',
                secFetchDest: 'document',
                upgradeInsecureRequests: '1'
            },
            mac_safari: {
                userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
                accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                acceptLanguage: 'zh-cn',
                acceptEncoding: 'gzip, deflate, br'
            }
        };
    }
    
    generateRandomProfile() {
        const profiles = Object.values(this.browserProfiles);
        return profiles[Math.floor(Math.random() * profiles.length)];
    }
    
    createFingerprintHeaders(profile = null) {
        const p = profile || this.generateRandomProfile();
        
        return {
            'User-Agent': p.userAgent,
            'Accept': p.accept,
            'Accept-Language': p.acceptLanguage,
            'Accept-Encoding': p.acceptEncoding,
            'Connection': 'keep-alive',
            'Upgrade-Insecure-Requests': p.upgradeInsecureRequests || '1',
            'Sec-CH-UA': p.secChUa,
            'Sec-CH-UA-Mobile': p.secChUaMobile,
            'Sec-CH-UA-Platform': p.secChUaPlatform,
            'Sec-Fetch-Site': p.secFetchSite,
            'Sec-Fetch-Mode': p.secFetchMode,
            'Sec-Fetch-User': p.secFetchUser,
            'Sec-Fetch-Dest': p.secFetchDest,
            'Cache-Control': 'max-age=0',
            'DNT': '1',
            'Referer': 'https://www.go-iptv.ggff.net/user.html',
            'Pragma': 'no-cache'
        };
    }
}

class StealthRequest {
    constructor() {
        this.fingerprintGen = new FingerprintGenerator();
        this.cookieJar = new Map();
    }
    
    // 创建带指纹的axios实例
    createClient(options = {}) {
        const headers = this.fingerprintGen.createFingerprintHeaders();
        
        const client = axios.create({
            timeout: 30000,
            httpsAgent: new https.Agent({ 
                keepAlive: true,
                rejectUnauthorized: false // 仅用于测试，生产环境应设为true
            }),
            headers: headers,
            ...options
        });
        
        // 请求拦截器 - 添加Cookie
        client.interceptors.request.use(async config => {
            const url = new URL(config.url);
            const domain = url.hostname;
            
            if (this.cookieJar.has(domain)) {
                config.headers.Cookie = this.cookieJar.get(domain);
            }
            
            // 随机延迟，模拟人类行为
            if (config.delay) {
                await this.randomDelay(config.delay.min, config.delay.max);
            }
            
            return config;
        });
        
        // 响应拦截器 - 保存Cookie
        client.interceptors.response.use(response => {
            const setCookie = response.headers['set-cookie'];
            if (setCookie) {
                const url = new URL(response.config.url);
                const domain = url.hostname;
                this.cookieJar.set(domain, Array.isArray(setCookie) ? setCookie.join('; ') : setCookie);
            }
            return response;
        });
        
        return client;
    }
    
    async randomDelay(min = 1000, max = 3000) {
        const delay = Math.floor(Math.random() * (max - min + 1)) + min;
        return new Promise(resolve => setTimeout(resolve, delay));
    }
    
    // 你的IPTV签到示例
    async iptvCheckin() {
        const client = this.createClient();
        
        try {
            printBlue('🔑 使用指纹模拟登录...');
            
            // 登录请求
            const loginResponse = await client.post(
                'https://www.go-iptv.ggff.net/auth.php?action=login',
                {username:'allen',password:'zh15532947128'},
                {
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    delay: { min: 1000, max: 2000 } // 随机延迟1-2秒
                }
            );
            
            console.log('✅ 登录成功');
            
            // 等待随机时间再签到
            await this.randomDelay(2000, 5000);
            
            // 签到请求（会自动携带Cookie）
            const checkinResponse = await client.post(
                'https://www.go-iptv.ggff.net/user.php?action=checkin',
                {},
                {
                    delay: { min: 1000, max: 3000 }
                }
            );
            
            printBlue('✅ 签到完成');
            printBlue('响应:' + JSON.stringify(checkinResponse.data));

            const mailOptions = {
                from: '"github action" <zh155329471280@163.com>',  // 发件人
                to: '568972743@qq.com',             // 收件人
                subject: 'go-iptv签到通知',         // 主题
                text: '这是一封纯文本邮件内容',           // 纯文本
                html: `<h1>今天是：${new Date().toLocaleString()}</h1><p>签到响应：${JSON.stringify(checkinResponse.data)}</p>`
              };
              await send163Email(mailOptions);
            
        } catch (error) {
            printRed('❌ 请求失败:', error.message);
        }
    }
}

// 使用示例
const stealthRequest = new StealthRequest();
await stealthRequest.iptvCheckin();