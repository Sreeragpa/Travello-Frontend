import { Pipe, PipeTransform } from '@angular/core';
import { ILikedUser } from '../../core/models/user.models';

@Pipe({ name: 'likesWithMutual', standalone: true })
export class LikesWithMutualPipe implements PipeTransform {
  transform(users: ILikedUser[] | undefined): string {
    const mutuals = (users ?? []).filter(user => user.isMutualFollow).slice(0, 2);
    if (!mutuals.length) return '';
    const names = mutuals.map(user => user.username).join(' and ');
    const others = (users?.length ?? 0) - mutuals.length;
    return others > 0 ? names + ' and ' + others + (others === 1 ? ' other' : ' others') : names;
  }
}
