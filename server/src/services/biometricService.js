import deviceRepository from '../repositories/deviceRepository.js';
import forwardService from './forwardService.js';
import AppError from '../utils/AppError.js';
import { logger } from '../utils/logger.js';

class BiometricService {
  /**
   * Pulls the serial number out of the incoming payload.
   * Different biometric software/vendors send different casing
   * ("SerialNo" vs "serialNo"), so we check both defensively
   * without assuming a single fixed schema.
   */
  extractSerialNo(payload) {
    const serialNo = payload?.SerialNo ?? payload?.serialNo ?? payload?.SerialNumber;

    if (!serialNo || typeof serialNo !== 'string' || serialNo.trim().length === 0) {
      throw new AppError(
        'Payload does not contain a valid SerialNo / serialNo field',
        400,
        'MISSING_SERIAL_NO'
      );
    }

    return serialNo.trim();
  }

  /**
   * Core gateway logic:
   * 1. Find device by SerialNo
   * 2. Find its CRM endpoint
   * 3. Confirm device / endpoint / crmType are all active
   * 4. Forward the EXACT SAME payload to that endpoint
   */
  async routeAndForwardPunch(payload) {
    const serialNo = this.extractSerialNo(payload);

    logger.info('Incoming punch request', { serialNo });

    // Step 1: find the device
    const device = await deviceRepository.findBySerialNo(serialNo);

    if (!device) {
      logger.warn('Device not found', { serialNo });
      throw new AppError(
        `No biometric device registered with SerialNo "${serialNo}"`,
        404,
        'DEVICE_NOT_FOUND'
      );
    }

    logger.info('Device found', { serialNo, deviceId: device.id });

    if (!device.isActive) {
      logger.warn('Device is inactive', { serialNo });
      throw new AppError(
        `Device "${serialNo}" is registered but marked inactive`,
        403,
        'DEVICE_INACTIVE'
      );
    }

    // Step 2: get the linked CRM endpoint (already included in the query)
    const endpoint = device.crmEndpoint;

    if (!endpoint) {
      logger.warn('Device has no linked CRM endpoint', { serialNo });
      throw new AppError(
        `Device "${serialNo}" is not linked to any CRM endpoint`,
        409,
        'ENDPOINT_NOT_LINKED'
      );
    }

    logger.info('Endpoint found', {
      serialNo,
      crmName: endpoint.crmName,
      endpointUrl: endpoint.endpointUrl,
    });

    if (!endpoint.isActive) {
      logger.warn('Endpoint is inactive', { endpointUrl: endpoint.endpointUrl });
      throw new AppError(
        `CRM endpoint "${endpoint.crmName}" is currently inactive`,
        403,
        'ENDPOINT_INACTIVE'
      );
    }

    if (endpoint.crmType && !endpoint.crmType.isActive) {
      logger.warn('CRM type is inactive', { crmType: endpoint.crmType.name });
      throw new AppError(
        `CRM type "${endpoint.crmType.name}" is currently inactive`,
        403,
        'CRM_TYPE_INACTIVE'
      );
    }

    // Step 3: forward the exact same payload — no transformation
    const forwardResult = await forwardService.forward(endpoint.endpointUrl, payload);

    if (!forwardResult.success) {
      throw new AppError(
        `Forwarding to "${endpoint.crmName}" failed: ${forwardResult.message}`,
        502,
        'FORWARD_FAILED'
      );
    }

    return {
      serialNo,
      routedTo: {
        crmName: endpoint.crmName,
        endpointUrl: endpoint.endpointUrl,
      },
      forwardResponse: {
        status: forwardResult.status,
        data: forwardResult.data,
      },
    };
  }
}

export default new BiometricService();
