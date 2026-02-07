// src/Valentine.jsx
import React, { useEffect, useRef, useState } from 'react'
import './valentine.css'

const NO_MESSAGES = [
  'Think again 😏',
  'Are you serious? 🤨',
  'I am warning you 😠',
  'Pritee are you serious 😭',
  'Say yes 😡',
  'Pleaseeeee 🥺'
]

// helper: random number between min and max
function random(min, max) {
  return Math.random() * (max - min) + min
}

/*
  Valentine component:
  - fullscreen container (100vw x 100vh)
  - background hearts layer (absolute positioned, inside viewport)
  - centered white card with message + Yes/No buttons
  - No button cycles messages in exact order and remains static until
    all messages are shown; after that it moves randomly inside card.
  - Yes button triggers fullscreen celebration; hearts continue.
*/
export default function Valentine() {
  const [hearts, setHearts] = useState([])
  const heartId = useRef(0)

  const [message, setMessage] = useState('Will you be my Valentine?')
  const [noClicks, setNoClicks] = useState(0) // how many No clicks processed (capped)
  const [noPos, setNoPos] = useState({ top: '60%', left: '60%' })
  const [noMoving, setNoMoving] = useState(false)
  const [yesClicked, setYesClicked] = useState(false)
  const [shakeKey, setShakeKey] = useState(0)

  const cardRef = useRef(null)

  // spawn hearts continuously (they animate via CSS and remove themselves)
  useEffect(() => {
    const t = setInterval(() => {
      const id = heartId.current++
      const size = random(20, 80)
      // keep hearts within viewport (avoid edges)
      const left = random(5, 95)
      const duration = random(4000, 9000)
      const rotate = random(-30, 30)
      setHearts((h) => [...h, { id, size, left, duration, rotate }])
    }, 450)
    return () => clearInterval(t)
  }, [])

  // remove heart by id
  function removeHeart(id) {
    setHearts((h) => h.filter((x) => x.id !== id))
  }

  // Handle No button click:
  // - Show messages in the strict order defined in NO_MESSAGES.
  // - No button must remain static while messages are being shown.
  // - Only after all messages have been displayed (i.e. user clicked enough times)
  //   does the No button start moving randomly inside the card.
  function handleNoClick() {
    // nextClicks caps at NO_MESSAGES.length (so after final message it equals length)
    const nextClicks = Math.min(noClicks + 1, NO_MESSAGES.length)
    if (nextClicks > 0 && nextClicks <= NO_MESSAGES.length) {
      setMessage(NO_MESSAGES[nextClicks - 1])
    }
    setNoClicks(nextClicks)

    // brief shake visual feedback on every click
    setShakeKey((k) => k + 1)

    // enable moving only after all messages have been shown
    if (nextClicks >= NO_MESSAGES.length) {
      setNoMoving(true)
      moveNoRandom()
    }
  }

  // move No button to a random position inside the card bounds
  function moveNoRandom() {
    const card = cardRef.current
    if (!card) return
    const rect = card.getBoundingClientRect()
    const padding = 12
    // button size assumptions: width ~110px, height ~48px
    const maxTop = Math.max(padding, rect.height - 48 - padding)
    const maxLeft = Math.max(padding, rect.width - 110 - padding)
    const top = random(padding, Math.max(maxTop, padding))
    const left = random(padding, Math.max(maxLeft, padding))
    setNoPos({ top: `${top}px`, left: `${left}px` })
  }

  // on hover, move only if noMoving is enabled (i.e., after all messages)
  function handleNoHover() {
    if (noMoving) moveNoRandom()
  }

  function handleYesClick() {
    setYesClicked(true)
  }

  return (
    <div className={'valentine-root'} style={{ position: 'relative' }}>
      {/* Hearts layer behind everything */}
      <div className="hearts-layer" aria-hidden>
        {hearts.map((h) => (
          <div
            key={h.id}
            className="heart"
            style={{
              left: `${h.left}%`,
              width: `${h.size}px`,
              height: `${h.size}px`,
              animationDuration: `${h.duration}ms`,
              transform: `rotate(${h.rotate}deg)`,
              bottom: '-40px' /* starts just below viewport edge visually */
            }}
            onAnimationEnd={() => removeHeart(h.id)}
          />
        ))}
      </div>

      {/* Center Card */}
      {!yesClicked ? (
        <div className="card valentine-card" ref={cardRef}>
          <h2 className="card-message">{message}</h2>
          <div className="card-actions">
            <button className="btn yes" onClick={handleYesClick} aria-label="Yes">
              Yes ❤️
            </button>

            <button
              className={'btn no' + (shakeKey % 2 === 1 ? ' shake' : '')}
              style={{ position: 'absolute', top: noPos.top, left: noPos.left }}
              onClick={handleNoClick}
              onMouseEnter={handleNoHover}
              aria-label="No"
            >
              No 💔
            </button>
          </div>
        </div>
      ) : (
        /* Celebration: keeps fullscreen layout and hearts continuing */
        <div className="celebration-screen">
          <div className="celebration-content">
            <img src="/love.gif" alt="Love" className="celebrate-gif" />
            <h1 className="celebrate-text">Yehhh, I Love You So Much 😚😘</h1>
          </div>
        </div>
      )}
    </div>
  )
}
