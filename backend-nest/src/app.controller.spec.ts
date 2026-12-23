import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  it('returns API info', () => {
    expect(appController.getInfo().status).toBe('ok');
  });

  it('returns health', () => {
    expect(appController.getHealth().status).toBe('ok');
  });
});
