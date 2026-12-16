import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

// 静态关卡由 Blender 排布。保留对象名，就能在 Blender 中重新摆放金币。
export async function loadWorld() {
  const loader = new GLTFLoader()
  const path = import.meta.env.BASE_URL + 'models/'
  const [map, fox] = await Promise.all([
    loader.loadAsync(path + 'Meadow.glb'),
    loader.loadAsync(path + 'Fox.glb'),
  ])
  const spawn = map.scene.getObjectByName('Spawn')
  const coins = map.scene.children.filter(obj => obj.name.startsWith('Coin_'))
  if (!spawn || !coins.length) throw Error('请检查地图中的 Spawn 和 Coin_ 对象')
  const player = new THREE.Group()
  const block = new THREE.Mesh(new THREE.BoxGeometry(.84, .84, .84),
    new THREE.MeshStandardMaterial({ color: 0xe9682d }))
  block.position.y = .42
  fox.scene.scale.setScalar(.013)
  player.add(block, fox.scene)
  block.visible = false

  const mixer = new THREE.AnimationMixer(fox.scene)
  const actions = Object.fromEntries(fox.animations.map(c => [c.name, mixer.clipAction(c)]))
  let current
  function animate(name, dt) {
    const next = actions[name]
    if (next !== current) {
      current?.fadeOut(.15)
      next.reset().fadeIn(.15).play()
      current = next
    }
    mixer.update(dt)
  }
  return { map: map.scene, spawn, coins, player, block, fox: fox.scene, animate }
}

// 正交相机让屏幕方向和地面坐标一致，方便新手定位。
export function createView(canvas) {
  const scene = new THREE.Scene()
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 80)
  camera.position.set(0, 16, 12)
  camera.lookAt(0, 0, 0)
  function resize() {
    const w = canvas.clientWidth, h = Math.max(1, canvas.clientHeight)
    const half = Math.max(5.85, 8.42 * h / w)
    camera.top = half; camera.bottom = -half
    camera.right = half * w / h; camera.left = -camera.right
    camera.updateProjectionMatrix()
    renderer.setSize(w, h, false)
  }
  new ResizeObserver(resize).observe(canvas)
  resize()
  const sun = new THREE.DirectionalLight(0xfff5db, 2.05)
  sun.position.set(-5, 10, 4)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: .1, far: 32 })
  sun.shadow.mapSize.set(1536, 1536)
  sun.shadow.normalBias = .018
  sun.shadow.bias = -.0002
  scene.add(new THREE.HemisphereLight(0xfff9f1, 0xd3e7eb, 1.72), sun)
  const rippleMat = new THREE.MeshBasicMaterial({color: 0xf4ffef, transparent: true, opacity: .44})
  const ripple = new THREE.RingGeometry(1, 1.03, 96)
  for (const s of [1, 1.07, 1.17]) {
    const wave = new THREE.Mesh(ripple, rippleMat)
    wave.rotation.x = -Math.PI / 2
    wave.scale.set(7.98 * s, 5.36 * s, 1)
    wave.position.y = -.76
    scene.add(wave)
  }
  return { scene, renderer, camera }
}
