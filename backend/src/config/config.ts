import * as path from 'path';
import * as dotenv from 'dotenv';

export const rootPath = path.resolve(__dirname, "../../../");
dotenv.config({ path: path.resolve(rootPath, ".env") });

export const configuration = async () => ({
    env: process.env.ENV || "local",
    port: parseInt(process.env.PORT || "3000", 10),
    baseUrl: process.env.API_URL,
    
    rootPath,
    upload: {
        folderBase: "uploads",
    },
});
