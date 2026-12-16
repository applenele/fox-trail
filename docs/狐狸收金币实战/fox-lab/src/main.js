import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const canvas = document.querySelector('canvas')
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
const scene = new THREE.Scene()
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 80)
camera.position.set(0, 16, 12)
camera.lookAt(0, 0, 0)
function resize() {
  const aspect = innerWidth / innerHeight
  const half = Math.max(6.7, 8.5 / aspect)
  camera.left = -half * aspect
  camera.right = half * aspect
  camera.top = half
  camera.bottom = -half
  camera.updateProjectionMatrix()
  renderer.setSize(innerWidth, innerHeight)
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
resize()
addEventListener('resize', resize)
const sun = new THREE.DirectionalLight(0xfff1d2, 2)
sun.position.set(-5, 10, 4)
sun.castShadow = true
Object.assign(sun.shadow.camera, { left:-10, right:10, top:10, bottom:-10 })
sun.shadow.mapSize.set(1024, 1024)
sun.shadow.normalBias = .025
renderer.shadowMap.enabled = true
scene.add(sun, new THREE.HemisphereLight(0xfffafa, 0xcde4e8, 1.6))

const loader = new GLTFLoader()
const [map, fox] = await Promise.all([
  loader.loadAsync('./models/Meadow.glb'),
  loader.loadAsync('./models/Fox.glb')
])
const spawn = map.scene.getObjectByName('Spawn')
const coins = map.scene.children.filter(o => o.name.startsWith('Coin_'))
if (!spawn || !coins.length) throw Error('请检查地图中的 Spawn 和 Coin_')
const player = new THREE.Group()
fox.scene.scale.setScalar(.013)
player.add(fox.scene)
scene.add(map.scene, player)
scene.traverse(o => {
  if (o.isMesh) o.castShadow = o.receiveShadow = true
})

const mixer = new THREE.AnimationMixer(fox.scene)
const actions = new Map(fox.animations.map(c => [c.name, mixer.clipAction(c)]))
let current
function play(name) {
  const next = actions.get(name)
  if (!next) throw Error('找不到动作 ' + name)
  if (next === current) return
  current?.fadeOut(.15)
  next.reset().fadeIn(.15).play()
  current = next
}

const keys = new Set()
const direction = new THREE.Vector3()
const ray = new THREE.Raycaster()
const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
let target = null
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return
  if (e.code === 'KeyR') reset()
  keys.add(e.code)
})
addEventListener('keyup', e => keys.delete(e.code))
addEventListener('blur', () => keys.clear())
canvas.onpointerdown = e => {
  const x = 2 * e.clientX / innerWidth - 1
  const y = 1 - 2 * e.clientY / innerHeight
  ray.setFromCamera({ x, y }, camera)
  target = ray.ray.intersectPlane(ground, new THREE.Vector3())
  const hit = coins.find(c => c.visible && ray.intersectObject(c, true).length)
  if (hit) target.set(hit.position.x, 0, hit.position.z)
}

const held = (a, b) => Number(keys.has(a) || keys.has(b))
function move(dt) {
  const x = held('KeyD','ArrowRight') - held('KeyA','ArrowLeft')
  const z = held('KeyS','ArrowDown') - held('KeyW','ArrowUp')
  direction.set(x, 0, z)
  const p = player.position
  if (x || z) target = null
  if (target) direction.subVectors(target, p)
  const fast = held('ShiftLeft','ShiftRight')
  const step = Math.min(direction.length(), (fast ? 5 : 2.85) * dt)
  if (step < .0001) return 'Survey'
  direction.normalize().multiplyScalar(step)
  const nx = THREE.MathUtils.clamp(p.x + direction.x, -5.6, 5.6)
  const nz = THREE.MathUtils.clamp(p.z + direction.z, -3.1, 3.1)
  if (nx === p.x && nz === p.z) return 'Survey'
  player.rotation.y = Math.atan2(nx - p.x, nz - p.z)
  p.set(nx, 0, nz)
  return fast ? 'Run' : 'Walk'
}

const score = document.querySelector('#score')
const again = document.querySelector('#again')
const hint = document.querySelector('#hint')
let count = 0
function display() {
  score.textContent = '金币 ' + count + ' / ' + coins.length
  again.hidden = count < coins.length
  hint.hidden = !again.hidden
}
function reset() {
  keys.clear()
  target = null
  player.position.copy(spawn.position)
  player.rotation.y = 1.1
  coins.forEach(c => c.visible = true)
  count = 0
  display()
}
function collect() {
  const p = player.position
  for (const c of coins) {
    if (!c.visible) continue
    if (Math.hypot(p.x - c.position.x, p.z - c.position.z) > .71) continue
    c.visible = false
    count++
    display()
  }
}
again.onclick = reset
reset()

let last = 0
renderer.setAnimationLoop(time => {
  const dt = Math.min((time - last) / 1000, .05)
  last = time
  play(count < coins.length ? move(dt) : 'Survey')
  collect()
  mixer.update(dt)
  for (const c of coins) c.rotation.y += 1.45 * dt
  renderer.render(scene, camera)
})
