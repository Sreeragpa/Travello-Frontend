import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { ConversationService } from '../../core/services/conversation.service';
import IConversation from '../../core/models/conversation.model';
import IUser from '../../core/models/user.models';
import { Router } from '@angular/router';
import { DateFormatPipe } from "../../shared/pipes/date-format.pipe";
import { SocketioService } from '../../core/services/socketio.service';
import { IMessage } from '../../core/models/message.model';
import { NavbarVisibilityService } from '../../core/services/navbar-visibility.service';

@Component({
    selector: 'app-chatpage',
    templateUrl: './chatpage.component.html',
    styleUrl: './chatpage.component.css',
    imports: [DateFormatPipe]
})
export class ChatpageComponent {
  readonly loading = signal(true);
  readonly loadError = signal(false);
  private readonly destroyRef = inject(DestroyRef);
  readonly conversations = signal<IConversation[]>([]);
  readonly searchQuery = signal('');

  constructor(private navbarVisibiltyService:NavbarVisibilityService,private conversationService: ConversationService,private router: Router,private socketioService: SocketioService){}
  ngOnInit() {
    this.navbarVisibiltyService.showNavBar()
    this.getCoversation()




    const socketTimer = setTimeout(() => {
      this.socketioService.on<IMessage>('newMessageNotification').pipe(
        takeUntilDestroyed(this.destroyRef)
      ).subscribe((res) => {
        this.getCoversation()

      })
    }, 100)
    this.destroyRef.onDestroy(() => clearTimeout(socketTimer));
  }
  onSearch(event: Event) {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  getChat(conversationid: string){
    this.router.navigate(['/chats',conversationid])
  }

  getCoversation(){
    this.loadError.set(false);
    this.conversationService.getAllConversation().pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.loading.set(false))
    ).subscribe({
      next:(res)=>{
        this.conversations.set(res.data ?? []);
      },
      error:(err)=>{
        this.loadError.set(true);

      }
    })
  }

  getConversationTitle(conversation: IConversation): string {
    if (conversation.isGroup) {
      return conversation.groupName?.trim() || 'Group chat';
    }

    const otherMember = this.getOtherMember(conversation);
    return otherMember?.name?.trim() || 'Chat';
  }

  getConversationAvatar(conversation: IConversation): string | undefined {
    if (conversation.isGroup) {
      return conversation.groupProfile;
    }

    return this.getOtherMember(conversation)?.profileimg;
  }

  getConversationPreview(conversation: IConversation): string {
    return conversation.latestMessage?.text?.trim() || 'No messages yet';
  }

  getConversationTime(conversation: IConversation): Date {
    return conversation.latestMessage?.createdAt || conversation.createdAt || new Date(0);
  }

  readonly filteredConversations = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();

    if (!query) {
      return this.conversations();
    }

    return this.conversations().filter((conversation) => {
      const title = this.getConversationTitle(conversation).toLowerCase();
      const preview = this.getConversationPreview(conversation).toLowerCase();

      return title.includes(query) || preview.includes(query);
    });
  });

  private getOtherMember(conversation: IConversation): IUser | undefined {
    if (!conversation.memberDetails?.length) {
      return undefined;
    }

    const currentUserId = conversation.currentUserId;
    if (!currentUserId) {
      return conversation.memberDetails[0];
    }

    return conversation.memberDetails.find((member) => member._id !== currentUserId) ?? conversation.memberDetails[0];
  }

}
