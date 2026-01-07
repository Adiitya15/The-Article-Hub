const Joi = require('joi')

exports.createArticleValidation = Joi.object({
  title: Joi.string().min(3).max(200).required(),
  content: Joi.string().min(10).required(),
  status: Joi.string().valid('draft', 'published').default('draft')
  
})

exports.allArticlesValidation = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  search: Joi.string().allow('', null),
  status: Joi.string().valid('draft', 'published').optional(),
});

exports.getArticleParamsValidation = Joi.object({
  id: Joi.string().hex().length(24).required(),
});

// Update (partial; at least one field required)
exports.updateArticleValidation = Joi.object({
  title: Joi.string().min(3).max(200),
  content: Joi.string().min(10),
  status: Joi.string().valid("draft", "published"),
  imageAction: Joi.string().valid("set-default").optional(), // ← Add this line
}).min(1)