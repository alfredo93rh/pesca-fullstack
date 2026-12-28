import type { ButtonHTMLAttributes } from 'react'
import { buttonClasses } from './buttonStyles'
import type { ButtonVariant } from './buttonStyles'

// Props del botón: todas las de un <button> normal (onClick, disabled, type…)
// más las nuestras: variante de color y si ocupa todo el ancho.
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  fullWidth?: boolean
}

export function Button({
  variant = 'primary',
  fullWidth = false,
  className = '',
  type = 'button',
  ...rest
}: ButtonProps) {
  return <button type={type} className={`${buttonClasses(variant, fullWidth)} ${className}`} {...rest} />
}
