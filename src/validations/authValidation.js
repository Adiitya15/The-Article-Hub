const Joi = require("joi")

 exports.registerValidation = Joi.object({
            firstName:Joi.string().min(3).trim().required().messages({
                "string.base": "First name must be a string",
                "string.empty": "First name is required",
                "string.min": "First name must be at least 3 characters"
            }),
            lastName: Joi.string().min(3).trim().required().messages({
                "string.base": "Last name must be a string",
                "string.empty": "Last name is required",
                "string.min": "Last name must be at least 3 characters"
            }),
            email: Joi.string().email().trim().required().messages({
                "string.email": "Enter a valid email address",
                "string.empty": "Email is required",
                "any.required": "Email is required"
            }),
            role: Joi.string().valid('user', 'admin').default('user').messages({
                "any.only": "Role must be either user or admin"
            })
        })

exports.setupPasswordValidation = Joi.object({
  password: Joi.string().min(8).max(128).required().messages({
    "string.min": "Password must be at least 8 characters",
    "string.empty": "Password is required"
  }),
  confirmPassword: Joi.string()
    .required()
    .valid(Joi.ref('password'))
    .messages({
      "any.only": "Passwords must match",
      "string.empty": "Confirm password is required"
    })
})

exports.paramsValidation = Joi.object({
  token: Joi.string().required()
});


exports.loginValidation = Joi.object({
  email: Joi.string().email().trim().required().messages({
    "string.email": "Enter a valid email address",
    "string.empty": "Email is required"
  }),
  password: Joi.string().min(8).max(128).required().messages({
    "string.min": "Password must be at least 8 characters long",
    "string.empty": "Password is required"
  })
})

exports.forgotPasswordValidation = Joi.object({
    email: Joi.string().email().trim().required().messages({
    "string.email": "Enter a valid email address",
    "string.empty": "Email is required"
  })
})

  exports.resetPasswordValidation = Joi.object({
    password: Joi.string().min(8).max(128).required().messages({
    "string.min": "Password must be at least 8 characters long",
    "string.empty": "Password is required"
  }),
  confirmPassword: Joi.string()
    .required()
    .valid(Joi.ref('password'))
    .messages({
      "any.only": "Passwords must match",
      "string.empty": "Confirm password is required"
    })
})

exports.updateUserValidation = Joi.object({
  firstName: Joi.string().min(3).trim().optional().messages({
    "string.base": "First name must be a string",
    "string.min": "First name must be at least 3 characters"
  }),

  lastName: Joi.string().min(3).trim().optional().messages({
    "string.base": "Last name must be a string",
    "string.min": "Last name must be at least 3 characters"
  }),

  role: Joi.string().valid("user", "admin").optional().messages({
    "any.only": "Role must be either user or admin"
  }),
    profileImage: Joi.string().uri().optional().messages({
    "string.base": "Profile image must be a string",
    "string.uri": "Profile image must be a valid URL"
  })
});

