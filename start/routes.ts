import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'

const AuthController = () => import('#controllers/auth_controller')
const PeopleController = () => import('#controllers/people_controller')

router.post('/register', [AuthController, 'register'])
router.post('/login', [AuthController, 'login'])

router
  .group(() => {
    router.get('/people', [PeopleController, 'index'])
    router.post('/people', [PeopleController, 'store'])
    router.get('/people/stats', [PeopleController, 'stats'])
    router.get('/people/:id', [PeopleController, 'show'])
    router.put('/people/:id', [PeopleController, 'update'])
    router.delete('/people/:id', [PeopleController, 'deactivate'])
  })
  .middleware([middleware.auth()])
  .prefix('/api')
