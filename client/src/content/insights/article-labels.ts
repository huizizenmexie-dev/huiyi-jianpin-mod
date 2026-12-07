import type { Locale } from "../routes";

interface ArticleLabels {
  sources: string;
  products: string;
  guides: string;
  email: string;
  procurement: string;
  application: string;
  enquiry: string;
  table: readonly [caption: string, factor: string, criterion: string];
  examples: string;
}
export const articleLabels: Record<Locale, ArticleLabels> = {
  en: {
    table: ["Buying guide", "Selection factor", "Evaluation criteria"], examples: "Examples for the project brief",
    sources: "Background reading", products: "Related ingredients", guides: "Related guides",
    email: "Email the sales team", procurement: "Request a quotation", application: "Discuss your application",
    enquiry: "Include the ingredient, intended use, quantity, destination and the specification or sample you need.",
  },
  "zh-CN": {
    table: ["选购指南", "选购要素", "考量标准"], examples: "应用场景与询价要点",
    sources: "延伸阅读（英文原文）", products: "相关原料", guides: "相关指南",
    email: "给销售团队发邮件", procurement: "索取原料报价", application: "讨论配方应用",
    enquiry: "请说明所需原料、用途、数量、目的地，以及希望核对的规格或样品。",
  },
  es: {
    table: ["Guía de compra", "Factor de selección", "Criterio de evaluación"], examples: "Ejemplos para preparar la consulta",
    sources: "Lecturas de referencia en inglés", products: "Ingredientes relacionados", guides: "Guías relacionadas",
    email: "Escribir al equipo comercial", procurement: "Solicitar una cotización", application: "Consultar sobre su aplicación",
    enquiry: "Indique el ingrediente, la aplicación, la cantidad, el destino y la especificación o muestra que necesita.",
  },
  "pt-BR": {
    table: ["Guia de compra", "Fator de seleção", "Critério de avaliação"], examples: "Exemplos para a consulta técnica",
    sources: "Leituras de referência em inglês", products: "Ingredientes relacionados", guides: "Guias relacionados",
    email: "Enviar e-mail à equipe comercial", procurement: "Solicitar cotação", application: "Conversar sobre a aplicação",
    enquiry: "Informe o ingrediente, a aplicação, a quantidade, o destino e a especificação ou amostra de que precisa.",
  },
  fr: {
    table: ["Guide d’achat", "Facteur de sélection", "Critère d’évaluation"], examples: "Exemples pour le cahier des charges",
    sources: "Lectures complémentaires en anglais", products: "Ingrédients associés", guides: "Guides associés",
    email: "Écrire au service commercial", procurement: "Demander un devis", application: "Échanger sur votre application",
    enquiry: "Précisez l’ingrédient, l’application, la quantité, la destination et la fiche technique ou l’échantillon recherché.",
  },
  ar: {
    table: ["دليل الشراء", "عامل الاختيار", "معيار التقييم"], examples: "أمثلة لإعداد طلب الشراء",
    sources: "مراجع للقراءة باللغة الإنجليزية", products: "مكوّنات ذات صلة", guides: "أدلة ذات صلة",
    email: "مراسلة فريق المبيعات", procurement: "طلب عرض سعر", application: "مناقشة التطبيق المطلوب",
    enquiry: "حدّد المكوّن والاستخدام المقصود والكمية والوجهة والمواصفات أو العينة التي تحتاجها.",
  },
  ru: {
    table: ["Руководство по закупке", "Фактор выбора", "Критерий оценки"], examples: "Примеры для технического задания",
    sources: "Материалы на английском языке", products: "Ингредиенты по теме", guides: "Материалы по теме",
    email: "Написать в отдел продаж", procurement: "Запросить коммерческое предложение", application: "Обсудить применение",
    enquiry: "Укажите ингредиент, назначение, количество, пункт назначения и нужную спецификацию или образец.",
  },
};
