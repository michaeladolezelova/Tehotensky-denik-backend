const Ajv = require("ajv");
const addFormats = require("ajv-formats").default;

const ajv = new Ajv({ allErrors: true });
addFormats(ajv);

const cache = new WeakMap();

// Ověří dtoIn podle schématu z kapitoly „Input validation“; vrací seznam chyb, nebo null
function validateDtoIn(schema, dtoIn) {
  if (!cache.has(schema)) cache.set(schema, ajv.compile(schema));
  const validate = cache.get(schema);
  return validate(dtoIn) ? null : validate.errors;
}

module.exports = { validateDtoIn };
