import { Controller, Get, Param } from '@nestjs/common';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  async findAll() {
    const notifications = await this.notificationsService.findAll();
    return {
      message: 'Notifications retrieved successfully',
      data: notifications,
    };
  }

  @Get('user/:userId')
  async findByUserId(@Param('userId') userId: string) {
    const notifications = await this.notificationsService.findByUserId(+userId);
    return {
      message: 'User notifications retrieved successfully',
      data: notifications,
    };
  }
}