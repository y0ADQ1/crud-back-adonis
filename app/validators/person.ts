import vine from '@vinejs/vine'

export const personValidator = vine.compile(
  vine.object({
    firstName: vine.string().trim().minLength(1).maxLength(50),
    lastName: vine.string().trim().minLength(1).maxLength(50),
    age: vine.number().min(0).max(150),
    gender: vine.enum(['male', 'female']),
    email: vine.string().email().trim().minLength(1),
    phoneNumber: vine
      .string()
      .trim()
      .minLength(1)
      .regex(/^\+?\d{10,15}$/),
  })
)
