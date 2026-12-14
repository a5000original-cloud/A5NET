import { Heap } from '@app/heap'

const MiniApps = Heap.Table('t_a5_mini_apps_M7K2', {
  slug: Heap.String({ customMeta: { title: 'Идентификатор (slug)' } }),
  name: Heap.String({ customMeta: { title: 'Название' } }),
  description: Heap.String({ customMeta: { title: 'Описание' } }),
  url: Heap.String({ customMeta: { title: 'Адрес запуска (https)' } }),
  iconUrl: Heap.String({ customMeta: { title: 'Иконка' } }),
  category: Heap.String({ customMeta: { title: 'Категория' } }),
  themeColor: Heap.String({ customMeta: { title: 'Цвет панели' } }),
  enabled: Heap.Boolean({ customMeta: { title: 'Показывать в каталоге' } }),
  sortOrder: Heap.Number({ customMeta: { title: 'Порядок' } }),
}, {
  customMeta: { title: 'A5NET · Мини-приложения', description: 'Сайты, которые открываются внутри A5NET на весь экран' },
})

export default MiniApps
