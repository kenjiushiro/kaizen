import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { LoginService } from '../google/services/login.service';

export const driveHttpInterceptor: HttpInterceptorFn = (req, next) => {
  const loginService = inject(LoginService)
  const token = loginService.getToken();
  const apiReq = req.clone({
    headers: req.headers.append('Authorization', `Bearer ${token}`)
  });

  return next(apiReq);
};
