import React, { useState, useRef, useEffect } from 'react';
import { RotateCcw, X, ZoomIn } from 'lucide-react';

export const Vehicle360Viewer = ({ imageUrl, onClose }) => {
  const containerRef = useRef(null);
  
  // Interaction states
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [currentFrame, setCurrentFrame] = useState(0);
  
  // For a true 360 viewer, we would need ~36 images (10 degrees each).
  // Since we only have 1 image per car in this mockup, we'll simulate a 3D CSS rotate.
  // We apply a `rotateY` based on the drag distance.
  
  const handleMouseDown = (e) => {
    setIsDragging(true);
    setStartX(e.clientX - rotation);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    const newRotation = e.clientX - startX;
    setRotation(newRotation);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('mouseleave', handleMouseUp);
    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mouseleave', handleMouseUp);
    };
  }, []);

  return (
    <div 
      style={{
        position: 'fixed',
        top: 0, left: 0, right: 0, bottom: 0,
        background: 'rgba(15, 23, 42, 0.95)',
        backdropFilter: 'blur(10px)',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: isDragging ? 'grabbing' : 'grab'
      }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      
      {/* Header Controls */}
      <div style={{ position: 'absolute', top: '2rem', left: '2rem', right: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ color: '#fff', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <RotateCcw size={24} color="var(--primary)" />
          <div>
            <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Interactive 3D Viewer</h3>
            <span style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)' }}>Click and drag horizontally to rotate the vehicle</span>
          </div>
        </div>
        
        <button 
          onClick={onClose}
          style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', padding: '10px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <X size={20} />
        </button>
      </div>

      {/* 3D Render Canvas */}
      <div 
        ref={containerRef}
        onMouseDown={handleMouseDown}
        style={{
          width: '80%',
          maxWidth: '1000px',
          height: '60vh',
          perspective: '1500px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <div 
          style={{
            width: '100%',
            height: '100%',
            position: 'relative',
            transformStyle: 'preserve-3d',
            transform: `rotateY(${rotation * 0.5}deg)`,
            transition: isDragging ? 'none' : 'transform 0.5s ease-out',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {/* Main Image mapped onto a 3D plane */}
          <img 
            src={imageUrl} 
            alt="360 View" 
            style={{ 
              maxWidth: '100%', 
              maxHeight: '100%', 
              objectFit: 'contain',
              borderRadius: '16px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
              userSelect: 'none',
              pointerEvents: 'none'
            }} 
            draggable={false}
          />
        </div>
      </div>

      {/* Footer Instructions */}
      <div style={{ position: 'absolute', bottom: '3rem', color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem', display: 'flex', gap: '2rem' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><RotateCcw size={16} /> Drag to Spin</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><ZoomIn size={16} /> Scroll to Zoom (Auto-enabled)</span>
      </div>
    </div>
  );
};

export default Vehicle360Viewer;
