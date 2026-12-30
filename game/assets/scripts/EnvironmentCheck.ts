import { _decorator, Color, Component, EffectAsset, Material, MeshRenderer, Node, primitives, utils } from 'cc';
import { gameName } from './GameInfo';

const { ccclass } = _decorator;

// 独立渲染测试，后续的校园场景无需依赖这个脚本。
@ccclass('EnvironmentCheck')
export class EnvironmentCheck extends Component {
    // 场景直接引用着色器，确保 Web 构建收集到动态创建的材质依赖。
    @_decorator.property(EffectAsset)
    surface: EffectAsset | null = null;

    private cube: Node | null = null;
    private angle = 0;

    start() {
        const effectAsset = this.surface;
        if (!effectAsset) throw new Error('请在测试场景中指定 builtin-standard。');
        const mesh = utils.createMesh(primitives.box());
        const addBox = (label: string, y: number, w: number, h: number, color: Color) => {
            const node = new Node(label);
            this.node.addChild(node);
            node.setPosition(0, y, 0);
            node.setScale(w, h, w);
            const material = new Material();
            material.initialize({ effectAsset });
            material.setProperty('mainColor', color);
            const renderer = node.addComponent(MeshRenderer);
            renderer.mesh = mesh;
            renderer.setMaterial(material, 0);
            return node;
        };
        addBox('Base', -0.56, 5.7, 0.45, new Color(32, 67, 78));
        addBox('Trim', -0.30, 5.54, 0.10, new Color(236, 177, 73));
        addBox('Platform', -0.12, 5.44, 0.30, new Color(221, 225, 211));
        this.cube = addBox('Test cube', 1.49, 2.24, 2.24, new Color(22, 154, 129));
        console.info('['+gameName+'] 3D environment ready');
    }

    update(dt: number) {
        this.angle = (this.angle + 32 * dt) % 360;
        this.cube?.setRotationFromEuler(0, this.angle, 0);
    }
}
