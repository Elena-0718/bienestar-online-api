
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CreatePaymentDto } from './dtos/create-payment.dto';
import { UpdatePaymentDto } from './dtos/update-payment.dto';
import { PaymentRepository } from './payment.repository';

import { OrderRepository } from 'src/order/order.repository';
import { SubscriptionRepository } from 'src/subscriptions/subscription.repository';
import { DeliveryRepository } from 'src/delivery/delivery.repository';

import { PaymentStatus } from 'src/entities/payment.entity';
import { Plan } from 'src/entities/plan.entity';

import { BillingCycle } from 'src/enum/billingcycle.enum';
import { Roles } from 'src/enum/roles.enum';

@Injectable()
export class PaymentService {
  constructor(
    private readonly paymentRepository: PaymentRepository,
    private readonly orderRepository: OrderRepository,
    private readonly subscriptionRepository: SubscriptionRepository,
    private readonly deliveryRepository: DeliveryRepository,

    @InjectRepository(Plan)
    private readonly planRepository: Repository<Plan>,
  ) {}

  // ==========================================
  // GET ALL PAYMENTS - ADMIN
  // ==========================================

  getAllPaymentsService() {
    return this.paymentRepository.getAllPaymentsRepository();
  }

  // ==========================================
  // CONFIRM PAYMENT - ADMIN
  // ==========================================

  async putConfirmPaymentService(uuid: string) {
    const payment =
      await this.paymentRepository.getPaymentByIdRepository(uuid);

    if (!payment) {
      throw new NotFoundException('Pago no encontrado.');
    }

    if (payment.status === PaymentStatus.CONFIRMED) {
      throw new ConflictException('El pago ya fue confirmado.');
    }

    // Validate shipping information before confirming payment.

    if (payment.order && !payment.order.delivery) {
      const address = payment.order.shippingAddress;
      const phone = payment.order.shippingPhone;

      if (!address || !phone) {
        throw new BadRequestException(
          'La orden no tiene dirección/teléfono de envío confirmados.',
        );
      }
    }

    // Confirm payment.
    // The repository already updates the order status.

    const result =
      await this.paymentRepository.putConfirmPaymentRepository(
        payment,
      );

    // Create delivery only if the order has no delivery.

    if (payment.order && !payment.order.delivery) {
      await this.deliveryRepository.createDelivery(
        payment.order,
      );
    }

    // Replace the active subscription when purchasing a plan.

    if (payment.plan && payment.user) {
      await this.subscriptionRepository.cancelAllActiveByUser(
        payment.user.uuid,
      );

      const startDate = new Date();
      const endDate = new Date(startDate);

      endDate.setMonth(startDate.getMonth() + 1);

      await this.subscriptionRepository.createSubscription({
        user: payment.user,
        plan: payment.plan,
        billingCycle: BillingCycle.MONTHLY,
        startDate,
        endDate,
      });
    }

    return result;
  }

  // ==========================================
  // REGISTER PAYMENT - USER
  // ==========================================

  async postRegisterPaymentService(
    req: any,
    dto: CreatePaymentDto,
  ) {
    const userUuid =
      req.user?.userId || req.user?.uuid;

    if (!userUuid) {
      throw new ForbiddenException(
        'No se pudo identificar al usuario autenticado.',
      );
    }

    // A payment must belong to either an order or a plan.

    if (dto.order_uuid && dto.plan_uuid) {
      throw new BadRequestException(
        'El pago debe corresponder únicamente a una orden o a un plan.',
      );
    }

    // ==========================================
    // CASE A: ORDER PAYMENT
    // ==========================================

    if (dto.order_uuid) {
      const order =
        await this.orderRepository.getOrderByIdRepository(
          dto.order_uuid,
        );

      if (!order) {
        throw new NotFoundException('La orden no existe.');
      }

      // Verify order ownership.

      if (order.user?.uuid !== userUuid) {
        throw new ForbiddenException(
          'No autorizado para pagar esta orden.',
        );
      }

      const existingPayment =
        await this.paymentRepository.getPaymentByOrderRepository(
          dto.order_uuid,
        );

      if (existingPayment) {
        throw new ConflictException(
          'La orden ya tiene un pago.',
        );
      }

      // Obtain the total from the database.

      const total = Number(order.total);

      if (!Number.isFinite(total) || total < 0) {
        throw new BadRequestException(
          'El importe de la orden no es válido.',
        );
      }

      return this.paymentRepository.postRegisterPaymentRepository({
        method: dto.method,
        total,
        user_uuid: userUuid,
        order_uuid: order.uuid,
      });
    }

    // ==========================================
    // CASE B: SUBSCRIPTION PLAN PAYMENT
    // ==========================================

    if (dto.plan_uuid) {
      const plan = await this.planRepository.findOne({
        where: {
          uuid: dto.plan_uuid,
        },
      });

      if (!plan) {
        throw new NotFoundException(
          'El plan no existe.',
        );
      }

      if (!plan.isActive) {
        throw new BadRequestException(
          'El plan no está disponible para contratación.',
        );
      }

      // Never trust the price submitted by the frontend.

      const total = Number(plan.price);

      if (!Number.isFinite(total) || total < 0) {
        throw new BadRequestException(
          'El precio del plan no es válido.',
        );
      }

      return this.paymentRepository.postRegisterPaymentRepository({
        method: dto.method,
        total,
        user_uuid: userUuid,
        plan_uuid: plan.uuid,
      });
    }

    throw new BadRequestException(
      'Faltan datos para procesar el pago (order_uuid o plan_uuid).',
    );
  }

  // ==========================================
  // UPDATE PAYMENT STATUS - ADMIN
  // ==========================================

  async putUpdatePaymentStatusService(
    uuid: string,
    dto: UpdatePaymentDto,
  ) {
    const payment =
      await this.paymentRepository.getPaymentByIdRepository(uuid);

    if (!payment) {
      throw new NotFoundException('Pago no encontrado.');
    }

    return this.paymentRepository.putUpdatePaymentStatusRepository(
      payment,
      dto,
    );
  }

  // ==========================================
  // REJECT PAYMENT - ADMIN
  // ==========================================

  async deletePaymentService(uuid: string) {
    const payment =
      await this.paymentRepository.getPaymentByIdRepository(uuid);

    if (!payment) {
      throw new NotFoundException('Pago no encontrado.');
    }

    return this.paymentRepository.deletePaymentRepository(
      payment,
    );
  }

  // ==========================================
  // GET PAYMENT BY ID - ADMIN / OWNER
  // ==========================================

  async getPaymentByIdService(
    uuid: string,
    req: any,
  ) {
    const authenticatedUser = req.user;

    const userUuid =
      authenticatedUser?.userId ||
      authenticatedUser?.uuid;

    const role = authenticatedUser?.role;

    if (!userUuid) {
      throw new ForbiddenException(
        'No se pudo identificar al usuario autenticado.',
      );
    }

    if (role !== Roles.ADMIN && role !== Roles.USER) {
      throw new ForbiddenException(
        'No autorizado para consultar pagos.',
      );
    }

    const payment =
      await this.paymentRepository.getPaymentByIdRepository(uuid);

    if (!payment) {
      throw new NotFoundException('Pago no encontrado.');
    }

    // Administrators can access any payment.

    if (role === Roles.ADMIN) {
      return payment;
    }

    // Customers can only access their own payments.

    if (payment.user?.uuid !== userUuid) {
      throw new ForbiddenException(
        'No autorizado para consultar este pago.',
      );
    }

    return payment;
  }
}
