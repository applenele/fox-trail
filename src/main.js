import * as THREE from 'three'
import { createView, loadWorld } from './world.js'
import './style.css'

const $ = id => document.getElementById(id)
const help = document.querySelector('dialog')
$('about').onclick = () => help.showModal()
start().catch(err => {
  $('status').hidden = false
  $('status').textContent = '加载失败。请检查 WebGL 和模型文件。' + err.message
  console.error(err)
})

async function start() {
  const canvas = document.querySelector('canvas')
  const { scene, camera, renderer } = createView(canvas)
  const { map, spawn, coins, player, block, fox, animate } = await loadWorld()
  scene.add(map, player)
  for (const group of [map, player]) group.traverse(obj => {
    if (!obj.isMesh) return
    obj.castShadow = true
    obj.receiveShadow = true
  })
  $('status').hidden = true
  $('total').textContent = '/ ' + coins.length
  const keys = new Set()
  const direction = new THREE.Vector3()
  const ray = new THREE.Raycaster()
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  let target = null, score = 0

  function changeModel(useFox) {
    fox.visible = useFox
    block.visible = !useFox
    $('fox').setAttribute('aria-pressed', String(useFox))
    $('block').setAttribute('aria-pressed', String(!useFox))
  }
  $('block').onclick = () => changeModel(false)
  $('fox').onclick = () => changeModel(true)

  function reset() {
    keys.clear()
    target = null
    player.position.copy(spawn.position)
    player.rotation.y = 1.11
    coins.forEach(c => c.visible = true)
    score = 0
    $('score').textContent = score
    $('win').hidden = true
  }
  $('restart').onclick = $('again').onclick = reset
  reset()

  addEventListener('keydown', e => {
    if (help.open || e.metaKey || e.ctrlKey || e.altKey) return
    if (e.code === 'KeyR' && !e.repeat) reset()
    if (e.code.startsWith('Arrow')) e.preventDefault()
    keys.add(e.code)
  })
  addEventListener('keyup', e => keys.delete(e.code))
  addEventListener('blur', () => keys.clear())
  help.addEventListener('close', () => keys.clear())
  canvas.onpointerdown = e => {
    if (score === coins.length) return
    const rect = canvas.getBoundingClientRect()
    const x = 2 * (e.clientX - rect.left) / rect.width - 1
    const y = 1 - 2 * (e.clientY - rect.top) / rect.height
    ray.setFromCamera({ x, y }, camera)
    target = ray.ray.intersectPlane(ground, new THREE.Vector3())
    // 金币浮在地面上方。点击它时，目标应落在金币正下方。
    const coin = coins.find(c => c.visible && ray.intersectObject(c, true).length)
    if (coin) target.set(coin.position.x, 0, coin.position.z)
    target.x = THREE.MathUtils.clamp(target.x, -5.6, 5.6)
    target.z = THREE.MathUtils.clamp(target.z, -3.1, 3.1)
  }

  const held = (a, b) => Number(keys.has(a) || keys.has(b))
  function move(dt) {
    const dx = held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft')
    const dz = held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp')
    direction.set(dx, 0, dz)
    if (dx || dz) target = null
    if (target) direction.subVectors(target, player.position)
    const fast = held('ShiftLeft', 'ShiftRight')
    const distance = Math.min(direction.length(), (fast ? 5 : 2.85) * dt)
    if (distance < .0001) return 'Survey'
    const pos = player.position
    direction.normalize()
    const x = THREE.MathUtils.clamp(pos.x + direction.x * distance, -5.6, 5.6)
    const z = THREE.MathUtils.clamp(pos.z + direction.z * distance, -3.1, 3.1)
    if (x === pos.x && z === pos.z) return 'Survey'
    player.rotation.y = Math.atan2(x - pos.x, z - pos.z)
    pos.set(x, 0, z)
    return fast ? 'Run' : 'Walk'
  }

  function collect() {
    const pos = player.position
    for (const coin of coins) {
      if (!coin.visible) continue
      const distance = Math.hypot(pos.x - coin.position.x, pos.z - coin.position.z)
      if (distance > .71) continue
      coin.visible = false
      $('score').textContent = ++score
      if (score === coins.length) $('win').hidden = false
    }
  }

  let previous = 0
  renderer.setAnimationLoop(time => {
    const dt = Math.min((time - previous) / 1000, .05)
    previous = time
    if (!help.open) {
      const action = score === coins.length ? 'Survey' : move(dt)
      collect()
      animate(action, dt)
      for (const coin of coins) coin.rotation.y += dt * 1.45
    }
    renderer.render(scene, camera)
  })
}
