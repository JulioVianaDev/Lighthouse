import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { Logger } from "@nestjs/common";
import { SeedService } from './modules/seed/services/seed.service';

const main = async () => {
    const logger = new Logger();
    const app = await NestFactory.create(AppModule);
    try {
        logger.debug("Iniciando Seed");

        const service = await app.get(SeedService, {
            strict: false,
        });
        await service.seedAll();

        logger.debug("Seed finalizada com sucesso!");
    } catch (error) {
        logger.error(error.message);
    } finally {
        await app.close();
        process.exit(0);
    }
};

main();
