import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Phone, Mail, Calendar, MessageSquare } from 'lucide-react';

const initialData = {
  columns: {
    'new': { id: 'new', title: 'New Leads', leadIds: ['lead-1', 'lead-2'] },
    'contacted': { id: 'contacted', title: 'Contacted', leadIds: ['lead-3'] },
    'test-drive': { id: 'test-drive', title: 'Test Drive Scheduled', leadIds: ['lead-4'] },
    'negotiation': { id: 'negotiation', title: 'Negotiation', leadIds: [] },
    'sold': { id: 'sold', title: 'Closed Won', leadIds: ['lead-5'] }
  },
  columnOrder: ['new', 'contacted', 'test-drive', 'negotiation', 'sold'],
  leads: {
    'lead-1': { id: 'lead-1', name: 'John Doe', vehicle: '2023 Tesla Model S', date: '2 hours ago', amount: '$85,000' },
    'lead-2': { id: 'lead-2', name: 'Sarah Connor', vehicle: '2021 Ford Bronco', date: '5 hours ago', amount: '$42,500' },
    'lead-3': { id: 'lead-3', name: 'Bruce Wayne', vehicle: '2022 Porsche 911', date: '1 day ago', amount: '$135,000' },
    'lead-4': { id: 'lead-4', name: 'Clark Kent', vehicle: '2019 Toyota Tacoma', date: '2 days ago', amount: '$31,000' },
    'lead-5': { id: 'lead-5', name: 'Diana Prince', vehicle: '2024 Aston Martin DB12', date: '1 week ago', amount: '$245,000' }
  }
};

export const LeadKanbanBoard = () => {
  const [data, setData] = useState(initialData);

  const onDragEnd = result => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const startColumn = data.columns[source.droppableId];
    const finishColumn = data.columns[destination.droppableId];

    // Moving within the same column
    if (startColumn === finishColumn) {
      const newLeadIds = Array.from(startColumn.leadIds);
      newLeadIds.splice(source.index, 1);
      newLeadIds.splice(destination.index, 0, draggableId);

      const newColumn = { ...startColumn, leadIds: newLeadIds };
      setData({ ...data, columns: { ...data.columns, [newColumn.id]: newColumn } });
      return;
    }

    // Moving from one column to another
    const startLeadIds = Array.from(startColumn.leadIds);
    startLeadIds.splice(source.index, 1);
    const newStart = { ...startColumn, leadIds: startLeadIds };

    const finishLeadIds = Array.from(finishColumn.leadIds);
    finishLeadIds.splice(destination.index, 0, draggableId);
    const newFinish = { ...finishColumn, leadIds: finishLeadIds };

    setData({
      ...data,
      columns: {
        ...data.columns,
        [newStart.id]: newStart,
        [newFinish.id]: newFinish
      }
    });
  };

  return (
    <div style={{ display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '1rem', minHeight: '600px' }}>
      <DragDropContext onDragEnd={onDragEnd}>
        {data.columnOrder.map(columnId => {
          const column = data.columns[columnId];
          const leads = column.leadIds.map(leadId => data.leads[leadId]);

          return (
            <div key={column.id} style={{ display: 'flex', flexDirection: 'column', width: '300px', flexShrink: 0, background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
              
              {/* Column Header */}
              <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-glass)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '0.9rem', fontWeight: '700', margin: 0, color: 'var(--text-primary)' }}>{column.title}</h3>
                <span className="badge" style={{ background: 'rgba(255,255,255,0.05)' }}>{leads.length}</span>
              </div>

              {/* Droppable Area */}
              <Droppable droppableId={column.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    style={{
                      padding: '1rem',
                      flexGrow: 1,
                      minHeight: '100px',
                      background: snapshot.isDraggingOver ? 'rgba(255,255,255,0.03)' : 'transparent',
                      transition: 'background 0.2s ease',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px'
                    }}
                  >
                    {leads.map((lead, index) => (
                      <Draggable key={lead.id} draggableId={lead.id} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            style={{
                              userSelect: 'none',
                              padding: '1rem',
                              background: 'rgba(15, 23, 42, 0.9)',
                              borderRadius: '8px',
                              border: snapshot.isDragging ? '1px solid var(--primary)' : '1px solid rgba(255,255,255,0.1)',
                              boxShadow: snapshot.isDragging ? '0 10px 20px rgba(0,0,0,0.3)' : '0 2px 4px rgba(0,0,0,0.1)',
                              ...provided.draggableProps.style
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                              <span style={{ fontWeight: '700', fontSize: '0.9rem', color: 'var(--text-primary)' }}>{lead.name}</span>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{lead.date}</span>
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                              {lead.vehicle}
                            </div>
                            
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '8px' }}>
                              <span style={{ fontWeight: '700', color: 'var(--primary)', fontSize: '0.85rem' }}>{lead.amount}</span>
                              <div style={{ display: 'flex', gap: '6px' }}>
                                <button style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '2px' }}><MessageSquare size={14} /></button>
                                <button style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '2px' }}><Phone size={14} /></button>
                              </div>
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>

            </div>
          );
        })}
      </DragDropContext>
    </div>
  );
};

export default LeadKanbanBoard;
