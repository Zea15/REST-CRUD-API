import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { BooksModule } from './books/books.module.js';
import { EquipmentsModule } from './equipments/equipments.module.js';
import { RestaurantsModule } from './restaurants/restaurants.module.js';

@Module({
  imports: [BooksModule, EquipmentsModule, RestaurantsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
