export function validarIngreso(usuario, password) {
  const passwordValida = '06102025';
  if (password === passwordValida) {
    localStorage.setItem('usuario', usuario);
    return true;
  }
  return false;
}

export function cerrarSesion() {
  localStorage.removeItem('usuario');
  window.location.href = 'index.html';
}

export function verificarSesion() {
  const usuario = localStorage.getItem('usuario');
  if (!usuario) {
    alert('Debe ingresar primero con un usuario y contraseña');
    window.location.href = 'index.html';
    return null;
  }
  return usuario;
}
