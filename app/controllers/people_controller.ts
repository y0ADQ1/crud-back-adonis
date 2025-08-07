import type { HttpContext } from '@adonisjs/core/http'
import Person from '#models/person'
import { personValidator } from '#validators/person'

export default class PeopleController {
  async index({ request, response }: HttpContext) {
    const page = Number(request.input('page', 1))
    const perPage = Number(request.input('perPage', 10))

    const people = await Person.query().where('is_active', true).paginate(page, perPage)

    return response.ok(people)
  }

  async store({ request, response }: HttpContext) {
    try {
      const data = request.only(['firstName', 'lastName', 'age', 'gender', 'email', 'phoneNumber'])
      console.log('Received data:', data)
      await personValidator.validate(data)
      const person = await Person.create({ ...data, isActive: true })
      return response.created({
        message: 'Persona creada correctamente',
        person,
      })
    } catch (error) {
      console.error('Validation error:', error)
      if (error.messages) {
        return response.badRequest({
          errors: error.messages,
          message: 'Errores de validación',
        })
      }
      return response.internalServerError({ message: 'Error al crear persona' })
    }
  }

  async show({ params, response }: HttpContext) {
    try {
      const person = await Person.findOrFail(params.id)
      return response.ok({
        message: 'Persona recuperada correctamente',
        person,
      })
    } catch (error) {
      return response.notFound({ message: 'Persona no encontrada' })
    }
  }

  async update({ params, request, response }: HttpContext) {
    try {
      const person = await Person.findOrFail(params.id)
      const data = request.only(['firstName', 'lastName', 'age', 'gender', 'email', 'phoneNumber'])
      console.log('Received data:', data)
      await personValidator.validate(data)
      person.merge(data)
      await person.save()
      return response.ok({
        message: 'Persona actualizada correctamente',
        person,
      })
    } catch (error) {
      console.error('Validation error:', error)
      if (error.messages) {
        return response.badRequest({
          errors: error.messages,
          message: 'Errores de validación',
        })
      }
      return response.notFound({ message: 'Persona no encontrada' })
    }
  }

  async deactivate({ params, response }: HttpContext) {
    try {
      const person = await Person.findOrFail(params.id)
      person.isActive = false
      await person.save()
      return response.ok({ message: 'Persona desactivada correctamente' })
    } catch (error) {
      return response.notFound({ message: 'Persona no encontrada' })
    }
  }

  async stats({ request, response }: HttpContext) {
    console.log('Stats endpoint called with filter:', request.input('filter', 'default'))
    const filter = request.input('filter', 'default')

    let data: Record<string, number>

    switch (filter) {
      case 'default':
        data = {
          male: await Person.query()
            .where('is_active', true)
            .where('gender', 'male')
            .count('* as total')
            .first()
            .then((res) => Number(res?.$extras.total) || 0),
          female: await Person.query()
            .where('is_active', true)
            .where('gender', 'female')
            .count('* as total')
            .first()
            .then((res) => Number(res?.$extras.total) || 0),
        }
        break

      case 'age':
        data = {
          adult: await Person.query()
            .where('is_active', true)
            .where('age', '>=', 18)
            .count('* as total')
            .first()
            .then((res) => Number(res?.$extras.total) || 0),
          minor: await Person.query()
            .where('is_active', true)
            .where('age', '<', 18)
            .count('* as total')
            .first()
            .then((res) => Number(res?.$extras.total) || 0),
        }
        break

      case 'combined':
        data = {
          male_adult: await Person.query()
            .where('is_active', true)
            .where('gender', 'male')
            .where('age', '>=', 18)
            .count('* as total')
            .first()
            .then((res) => Number(res?.$extras.total) || 0),
          male_minor: await Person.query()
            .where('is_active', true)
            .where('gender', 'male')
            .where('age', '<', 18)
            .count('* as total')
            .first()
            .then((res) => Number(res?.$extras.total) || 0),
          female_adult: await Person.query()
            .where('is_active', true)
            .where('gender', 'female')
            .where('age', '>=', 18)
            .count('* as total')
            .first()
            .then((res) => Number(res?.$extras.total) || 0),
          female_minor: await Person.query()
            .where('is_active', true)
            .where('gender', 'female')
            .where('age', '<', 18)
            .count('* as total')
            .first()
            .then((res) => Number(res?.$extras.total) || 0),
        }
        break

      default:
        return response.badRequest({ error: 'Filtro no válido' })
    }

    return response.ok(data)
  }
}
