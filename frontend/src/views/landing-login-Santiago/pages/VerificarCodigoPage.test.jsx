import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import VerificarCodigoPage from './VerificarCodigoPage';

function renderConRutas(initialEntry) {
  render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/verificar-codigo" element={<VerificarCodigoPage />} />
        <Route path="/olvide-mi-contrasena" element={<div>Pantalla Olvidé mi contraseña</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('VerificarCodigoPage', () => {
  it('muestra el título y 6 casillas para el código', () => {
    renderConRutas({ pathname: '/verificar-codigo', state: { email: 'test@test.com' } });
    expect(screen.getByRole('heading', { name: /Ingresa tu código de recuperación/i })).toBeInTheDocument();
    expect(screen.getAllByRole('textbox')).toHaveLength(6);
  });

  it('el botón "Verificar código" empieza deshabilitado', () => {
    renderConRutas({ pathname: '/verificar-codigo', state: { email: 'test@test.com' } });
    expect(screen.getByRole('button', { name: /Verificar código/i })).toBeDisabled();
  });

  it('si no hay email en el state, redirige a "Olvidé mi contraseña"', () => {
    renderConRutas({ pathname: '/verificar-codigo' }); // sin state
    expect(screen.getByText('Pantalla Olvidé mi contraseña')).toBeInTheDocument();
  });
  it('al escribir o pegar el código de corrido, reparte un dígito por casilla', () => {
    renderConRutas({ pathname: '/verificar-codigo', state: { email: 'test@test.com' } });
    const casillas = screen.getAllByRole('textbox');
    fireEvent.change(casillas[0], { target: { value: '482915' } });
    expect(casillas.map((c) => c.value).join('')).toBe('482915');
    expect(screen.getByRole('button', { name: /Verificar código/i })).toBeEnabled();
  });

  it('al escribir sobre una casilla con dígito, queda el dígito nuevo', () => {
    renderConRutas({ pathname: '/verificar-codigo', state: { email: 'test@test.com' } });
    const casillas = screen.getAllByRole('textbox');
    fireEvent.change(casillas[2], { target: { value: '4' } });
    fireEvent.change(casillas[2], { target: { value: '47' } });
    expect(casillas[2].value).toBe('7');
    expect(casillas[3].value).toBe('');
  });
});
