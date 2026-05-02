import z from 'zod';
const registerUser = z.object({
  body: z.object({
    firstName: z.string({
      required_error: 'First name is required!',
    }).min(1, 'First name cannot be empty'),
    lastName: z.string({
      required_error: 'Last name is required!',
    }).min(1, 'Last name cannot be empty'),
    email: z
      .string({
        required_error: 'Email is required!',
      })
      .email({
        message: 'Invalid email format!',
      }),
    password: z.string().optional(),
    registerType: z.enum(['EMAILPASS', 'GOOGLE']).optional(),
  }).refine((data) => {
    // If registerType is not GOOGLE, password is required and must be at least 6 characters
    if (data.registerType !== 'GOOGLE') {
      return data.password && data.password.length >= 6;
    }
    return true;
  }, {
    message: 'Password must be at least 6 characters',
    path: ['password'],
  }),
});

const support = z.object({
  body: z.object({
    name: z.string({
      required_error: 'Name is required!',
    }).min(1, 'Name cannot be empty'),
    email: z
      .string({
        required_error: 'Email is required!',
      })
      .email({
        message: 'Invalid email format!',
      }),
    message: z.string({
      required_error: 'Message is required!',
    }).min(1, 'Message cannot be empty'),
  }),
});

export const UserValidations = { registerUser, support };
