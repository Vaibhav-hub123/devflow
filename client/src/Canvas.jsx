import { ReactFlow, Controls, Background, BackgroundVariant, Handle, Position } from '@xyflow/react'
import '@xyflow/react/dist/style.css'

function Tile({ data }) {
  return (
    <>
      <Handle type="target" position={Position.Left} />
      <div className="nodrag nopan" style={{ pointerEvents: 'auto' }}>
        {data.content}
      </div>
      <Handle type="source" position={data.grid ? Position.Left : Position.Right} />
    </>
  )
}
const nodeTypes = { tile: Tile }
export default function Canvas({ items, grid = false }) {
  const nodes = items.map(({ id, x, y, content }) => ({
    id,
    type: 'tile',
    position: { x, y },
    data: { content, grid },
  }))
  const edges = items
    .filter((item) => item.parent)
    .map(({ id, parent }) => ({
      id: parent + '-' + id,
      source: parent,
      target: id,
      type: grid ? 'smoothstep' : 'default',
      pathOptions: grid ? { offset: 18 } : undefined,
      style: { stroke: '#536ea9', strokeWidth: 1.5 },
    }))
  return (
    <div className="canvas">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        colorMode="dark"
        fitView
        fitViewOptions={{ maxZoom: 1.15, padding: 0.2 }}
        minZoom={0.05}
        maxZoom={2}
        nodesDraggable={false}
        nodesConnectable={false}
        nodesFocusable={false}
        edgesFocusable={false}
        elementsSelectable={false}
        deleteKeyCode={null}
      >
        <Controls showInteractive={false} />
        <Background
          variant={grid ? BackgroundVariant.Lines : BackgroundVariant.Dots}
          gap={24}
          color={grid ? '#1d2c46' : '#394b70'}
          size={1.3}
        />
      </ReactFlow>
    </div>
  )
}
