import {httpClient} from "@/api/index";

export async function create(body: any) {
    return httpClient.post('/api/cmd/table/create', body);
}