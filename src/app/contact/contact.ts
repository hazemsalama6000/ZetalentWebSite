import { Component, computed, inject, signal } from '@angular/core';
import { PageHeader } from '../shared/page-header';
import { Reveal } from '../shared/reveal';
import { Icon } from '../shared/icon';
import { I18nService } from '../i18n/i18n.service';
import { TranslatePipe } from '../i18n/translate.pipe';

interface OfficeText {
  region: string;
  address: string;
}

interface Office extends OfficeText {
  phones: string[];
}

type SendStatus = 'idle' | 'sending' | 'success' | 'error';

const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const WEB3FORMS_ACCESS_KEY = '35da4b12-131d-4e41-8e4a-15eb1030125a';

const OFFICE_PHONES: string[][] = [
  ['+966 114040315', '+966 507471935'],
  ['+202 24026452', '+20100 7513507'],
];

@Component({
  selector: 'app-contact',
  imports: [PageHeader, Reveal, Icon, TranslatePipe],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class Contact {
  protected readonly i18n = inject(I18nService);

  protected readonly offices = computed<Office[]>(() =>
    this.i18n
      .list<OfficeText>('contact.offices')
      .map((office, i) => ({ ...office, phones: OFFICE_PHONES[i] ?? [] })),
  );

  protected readonly contactEmail = 'info@zetalentss.com';

  protected readonly status = signal<SendStatus>('idle');

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    if (this.status() === 'sending') return;

    const form = event.target as HTMLFormElement;
    const formData = new FormData(form);
    const name = String(formData.get('name') ?? '').trim();

    formData.append('access_key', WEB3FORMS_ACCESS_KEY);
    formData.append(
      'subject',
      this.i18n.translate('contact.mailSubject', {
        name: name || this.i18n.translate('contact.aVisitor'),
      }),
    );
    formData.append('from_name', 'Zetalent Website');

    this.status.set('sending');
    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: formData,
      });
      const data = await response.json().catch(() => null);

      if (response.ok && data?.success !== false) {
        this.status.set('success');
        form.reset();
      } else {
        this.status.set('error');
      }
    } catch {
      this.status.set('error');
    }
  }
}
