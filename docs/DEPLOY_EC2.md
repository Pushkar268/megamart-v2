# EC2 Deployment (HTTP Only)

## On EC2
1. Install Node.js 20 LTS
2. Install PM2
3. Copy API folder to `/opt/megamart/api`
4. Set `.env` values
5. Build and run:
   - `npm install`
   - `npm run build`
   - `pm2 start dist/main.js --name megamart-api`

## Next
- Add Nginx reverse proxy
- Add SSL with Certbot
