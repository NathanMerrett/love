import React, { useRef, useState } from 'react'
import confetti from 'canvas-confetti'

export default function App() {
  const [accepted, setAccepted] = useState(false)
  const cardRef = useRef<HTMLDivElement | null>(null)
  const noRef = useRef<HTMLButtonElement | null>(null)
  
  const [noStyle, setNoStyle] = useState<{ top: string | number; left: string | number; position: 'absolute' | 'static' | 'fixed' }>({
    top: 'auto',
    left: 'auto',
    position: 'static'
  })

  function moveNoRandomly() {
    const btn = noRef.current
    const card = cardRef.current
    if (!btn || !card) return

    const btnRect = btn.getBoundingClientRect()
    const cardRect = card.getBoundingClientRect()
    
    // Calculate available window space
    const maxX = window.innerWidth - btnRect.width - 20 // 20px padding
    const maxY = window.innerHeight - btnRect.height - 20

    let newX, newY
    let overlap = true
    let attempts = 0

    // Try up to 50 times to find a spot that DOESN'T overlap the card
    while (overlap && attempts < 50) {
      newX = Math.floor(Math.random() * maxX) + 10
      newY = Math.floor(Math.random() * maxY) + 10

      // Simple AABB collision detection with a 20px buffer around the card
      const buffer = 20
      const noOverlapX = newX + btnRect.width < cardRect.left - buffer || newX > cardRect.right + buffer
      const noOverlapY = newY + btnRect.height < cardRect.top - buffer || newY > cardRect.bottom + buffer

      if (noOverlapX || noOverlapY) {
        overlap = false
      }
      attempts++
    }

    setNoStyle({ left: `${newX}px`, top: `${newY}px`, position: 'fixed' })
  }

  function handleNoEnter() {
    moveNoRandomly()
  }

  function handleNoClick(e: React.MouseEvent) {
    e.preventDefault()
    moveNoRandomly()
  }

  function handleYes() {
    setAccepted(true)
    const duration = 2 * 1000
    const end = Date.now() + duration;
    (function frame() {
      confetti({ particleCount: 5, angle: 60, spread: 55, origin: { x: 0 } })
      confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1 } })
      if (Date.now() < end) requestAnimationFrame(frame)
    })()
  }

  // Optional: Move if mouse gets too close even without hovering
  function handlePageMove(e: React.MouseEvent) {
    if (accepted || noStyle.position === 'static') return

    const btn = noRef.current
    if (!btn) return
    const btnRect = btn.getBoundingClientRect()
    
    const btnX = btnRect.left + btnRect.width / 2
    const btnY = btnRect.top + btnRect.height / 2
    
    const dist = Math.hypot(e.clientX - btnX, e.clientY - btnY)
    
    // Sensitivity radius
    if (dist < 100) moveNoRandomly()
  }

  return (
    <div className="page" onMouseMove={handlePageMove}>
      <style>{`
        .page { width: 100vw; height: 100vh; display: flex; justify-content: center; align-items: center; background-color: #ffe6e6; overflow: hidden; font-family: sans-serif; }
        .card { 
          text-align: center; background: white; padding: 40px; border-radius: 20px; 
          box-shadow: 0 10px 25px rgba(0,0,0,0.1); z-index: 10; width: 90%; max-width: 500px;
          display: flex; flex-direction: column; align-items: center; justify-content: center;
        }
        .controls { 
          display: flex; justify-content: center; gap: 20px; margin-top: 30px; 
          width: 100%; min-height: 50px; /* Reserves space so layout doesn't jump */
        }
        .yes { padding: 15px 30px; font-size: 1.2rem; background-color: #ff4d6d; color: white; border: none; border-radius: 50px; cursor: pointer; transition: transform 0.2s; font-weight: bold; }
        .yes:hover { transform: scale(1.1); }
        
        .no { 
          padding: 15px 30px; font-size: 1.2rem; background-color: #555; color: white; 
          border: none; border-radius: 50px; cursor: pointer; font-weight: bold; 
          z-index: 9999; /* Ensure it stays on top */
        }
        h1 { color: #d41442; margin-bottom: 10px; }
        p { color: #666; }
        .frog-img { width: 100%; border-radius: 15px; margin-top: 20px; }
      `}</style>

      {accepted ? (
        <div className="card">
          <h1>Yay! I knew you'd say yes!💖</h1>
          <img 
            src="https://media0.giphy.com/media/v1.Y2lkPTc5MGI3NjExcjNrNHhlbHM1YTd3cTZwYndzeGRvZmVqazhnYnkyemp3N29nYWo1cyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/KX0swolOzQYiuWIuzH/giphy.gif" 
            alt="Happy Frog Meme" 
            className="frog-img"
          />
        </div>
      ) : (
        <div className="card" ref={cardRef}>
          <h1>Will you be my Valentine?</h1>
          <div className="controls">
            <button className="yes" onClick={handleYes}>Yes</button>
            <button
              ref={noRef}
              className="no"
              style={noStyle as React.CSSProperties}
              onMouseEnter={handleNoEnter}
              onClick={handleNoClick}
            >
              No
            </button>
          </div>
        </div>
      )}
    </div>
  )
}