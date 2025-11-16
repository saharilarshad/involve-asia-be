import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { INestApplication } from "@nestjs/common";
import * as fs from 'fs'

export function swaggerSetup(app: INestApplication, config: any) {
  const swaggerConfig = new DocumentBuilder()
    .setTitle(config.name)
    .setDescription(config.desc)
    .setVersion(config.version)
    // .addBearerAuth()
    .build()

    const document = SwaggerModule.createDocument(app, swaggerConfig)

    fs.writeFileSync('./swagger-spec.json', JSON.stringify(document))
    SwaggerModule.setup(`doc/${config.api_name}`, app, document)
}