import axios from 'axios';
import { logger } from '../utils/logger.js';

const FORWARD_TIMEOUT_MS = Number(process.env.FORWARD_TIMEOUT_MS) || 10000;

class ForwardService {
  /**
   * Forwards the EXACT SAME payload to the destination CRM endpoint.
   * Does not touch/transform the body in any way.
   */
  async forward(endpointUrl, payload) {
    logger.info('Forward started', { endpointUrl });

    try {
      const response = await axios.post(endpointUrl, payload, {
        headers: { 'Content-Type': 'application/json' },
        timeout: FORWARD_TIMEOUT_MS,
      });

      logger.info('Forward success', {
        endpointUrl,
        status: response.status,
      });

      return {
        success: true,
        status: response.status,
        data: response.data,
      };
    } catch (error) {
      const status = error.response?.status ?? null;
      const responseData = error.response?.data ?? null;

      logger.error('Forward failed', {
        endpointUrl,
        status,
        message: error.message,
      });

      return {
        success: false,
        status,
        data: responseData,
        message: error.message,
      };
    }
  }
}

export default new ForwardService();
