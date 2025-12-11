const validate = (schema, location = "body") => {
  return (req, res, next) => {
    const target =
      location === "query" ? req.query :
      location === "params" ? req.params :
      req.body;

    const { error, value } = schema.validate(target, { abortEarly: true, stripUnknown: true });

    if (error) {
      return res.status(400).json({
        status: false,
        message: error.details[0].message,
      });
    }

    // Assign sanitized values back
    if (location === "query") req.query = value;
    else if (location === "params") req.params = value;
    else req.body = value;

    next();
  };
};

module.exports = validate;

