const directory = process.env.LEONIDA_BASE_PATH?.trim().replace(
  /^\/+|\/+$/g,
  '',
)

export const basePath = directory ? `/${directory}/` : '/'
