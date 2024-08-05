import { z } from 'zod';

export default class OrganizationValidation {
  static CREATE = z.object({
    faskes_uuid: z.string().uuid(),
    code: z.string().max(255),
    name: z.string().max(255),
    phone: z.string().max(15),
    email: z.string().email().max(255),
    url: z.string().url().max(255).optional().nullable(),
    address: z.string().max(255),
    address_city: z.string().max(255),
    postal_code: z.number().int().optional().nullable(),
    status: z.boolean(),
  });

  static UPDATE = z.object({
    code: z.string().max(255).optional(),
    name: z.string().max(255).optional(),
    phone: z.string().max(15).optional(),
    email: z.string().email().max(255).optional(),
    url: z.string().url().max(255).optional().nullable(),
    address: z.string().max(255).optional(),
    address_city: z.string().max(255).optional(),
    postal_code: z.number().int().optional().nullable(),
    status: z.boolean().optional(),
  });
}
