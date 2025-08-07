import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import type { Authenticators } from '@adonisjs/auth/types'

export default class AuthMiddleware {
  redirectTo = '/login'

  async handle(
    ctx: HttpContext,
    next: NextFn,
    options: {
      guards?: (keyof Authenticators)[]
    } = {}
  ) {
    console.log('Auth middleware executing for URL:', ctx.request.url())
    console.log('Authorization header:', ctx.request.header('Authorization'))
    try {
      await ctx.auth.authenticateUsing(options.guards)
      console.log('Authenticated user:', ctx.auth.user)
      return next()
    } catch (error) {
      console.error('Auth middleware error:', error.message)
      return ctx.response.status(401).json({
        message: 'No autorizado. Por favor, inicia sesión de nuevo',
      })
    }
  }
}
