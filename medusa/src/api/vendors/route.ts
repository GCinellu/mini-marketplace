import {
  AuthenticatedMedusaRequest,
  MedusaResponse
} from "@medusajs/framework";
import { MedusaError } from "@medusajs/utils";
import { z } from 'zod'
import createVendorWorkflow, {
  CreateVendorWorkflowInput,
} from "../../workflows/marketplace/create-vendor";

export const PostVendorCreateSchema = z.object({
  name: z.string(),
  handle: z.string().optional(),
  logo: z.string().optional(),
  admin: z.object({
    email: z.string(),
    first_name: z.string().optional(),
    last_name: z.string().optional(),
  }).strict(),
}).strict()

type RequestBody = z.infer<typeof PostVendorCreateSchema>;

export const POST = async (
  req: AuthenticatedMedusaRequest<RequestBody>,
  res: MedusaResponse
) => {
  if (req.auth_context?.actor_id) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Request already authenticated as a vendor."
    )
  }
  
  const vendorData = req.validatedBody
  const authIdentityId = req.auth_context?.auth_identity_id
  console.log(`[INFO] vendorData`, vendorData);
  const { result } = await createVendorWorkflow(req.scope)
    .run({
      input: {
        ...vendorData,
        authIdentityId
      } as CreateVendorWorkflowInput,
    })
  
  res.json({
    vendor: result.vendor,
  })
}
