export type Validator<TValue> = (value: TValue) => string | undefined

export type ValidationSchema<TValues extends object> = {
  [K in keyof TValues]?: readonly Validator<TValues[K]>[]
}

export type ValidationErrors<TValues extends object> = Partial<
  Record<keyof TValues, string>
>

export function validateForm<TValues extends object>(
  values: TValues,
  schema: ValidationSchema<TValues>,
): ValidationErrors<TValues> {
  const errors: ValidationErrors<TValues> = {}

  for (const field of Object.keys(schema) as Array<keyof TValues>) {
    const rules = schema[field]
    if (!rules) continue

    for (const rule of rules) {
      const message = rule(values[field])
      if (message) {
        errors[field] = message
        break
      }
    }
  }

  return errors
}

export function hasValidationErrors<TValues extends object>(
  errors: ValidationErrors<TValues>,
): boolean {
  return Object.values(errors).some(Boolean)
}

export function required(
  message = 'This field is required.',
): Validator<string> {
  return (value) => (value.trim().length === 0 ? message : undefined)
}

export function maxLength(
  limit: number,
  message = `Must be ${limit} characters or fewer.`,
): Validator<string> {
  return (value) => (value.trim().length > limit ? message : undefined)
}

export function positiveNumber(
  message = 'Must be greater than zero.',
): Validator<string> {
  return (value) => {
    const trimmed = value.trim()
    if (trimmed.length === 0) return message
    const parsed = Number(trimmed)
    return !Number.isFinite(parsed) || parsed <= 0 ? message : undefined
  }
}
